import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { weaviateUrl, className, limit = 100, offset = 0 } = await req.json();
    
    if (!weaviateUrl || !className) {
      return new Response(
        JSON.stringify({ error: 'weaviateUrl and className are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`Fetching objects from: ${weaviateUrl}/graphql for class ${className}`);

    // First, get the schema to know what properties exist
    const schemaResponse = await fetch(`${weaviateUrl}/schema/${className}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!schemaResponse.ok) {
      const errorText = await schemaResponse.text();
      console.error('Schema fetch error:', errorText);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to fetch schema from Weaviate',
          details: errorText 
        }),
        { 
          status: schemaResponse.status, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const schemaData = await schemaResponse.json();
    const properties = schemaData.properties || [];
    
    // Build property fields for GraphQL query
    const propertyFields = properties.map((prop: any) => prop.name).join('\n                ');

    // Fetch total count using Aggregate
    const aggregateResponse = await fetch(`${weaviateUrl}/graphql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          {
            Aggregate {
              ${className} {
                meta {
                  count
                }
              }
            }
          }
        `
      })
    });

    if (!aggregateResponse.ok) {
      const errorText = await aggregateResponse.text();
      console.error('Weaviate aggregate error:', errorText);
    }

    const aggregateData = await aggregateResponse.json();
    const totalCount = aggregateData?.data?.Aggregate?.[className]?.[0]?.meta?.count || 0;

    // Fetch objects with properties and vector data using GraphQL
    const response = await fetch(`${weaviateUrl}/graphql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          {
            Get {
              ${className}(limit: ${limit}, offset: ${offset}) {
                ${propertyFields}
                _additional {
                  id
                  vector
                }
              }
            }
          }
        `
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Weaviate error:', errorText);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to fetch objects from Weaviate',
          details: errorText 
        }),
        { 
          status: response.status, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const data = await response.json();
    const objects = data.data?.Get?.[className] || [];
    console.log(`Successfully fetched ${objects.length} objects out of ${totalCount} total from ${className}`);

    return new Response(
      JSON.stringify({ 
        objects, 
        totalCount,
        currentPage: Math.floor(offset / limit) + 1,
        itemsPerPage: limit
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in get-objects function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
