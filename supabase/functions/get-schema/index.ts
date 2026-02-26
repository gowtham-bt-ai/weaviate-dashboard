import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { weaviateUrl } = await req.json();
    
    if (!weaviateUrl) {
      return new Response(
        JSON.stringify({ error: 'weaviateUrl is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`Fetching schema from: ${weaviateUrl}/schema`);

    // Fetch schema from Weaviate
    const response = await fetch(`${weaviateUrl}/schema`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Weaviate error:', errorText);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to fetch schema from Weaviate',
          details: errorText 
        }),
        { 
          status: response.status, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const data = await response.json();
    const classes = data.classes || [];
    console.log(`Successfully fetched ${classes.length} collections`);

    // Fetch object counts for each collection
    const classesWithCounts = await Promise.all(
      classes.map(async (classItem: any) => {
        try {
          const countResponse = await fetch(`${weaviateUrl}/graphql`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              query: `
                {
                  Aggregate {
                    ${classItem.class} {
                      meta {
                        count
                      }
                    }
                  }
                }
              `
            })
          });

          const countData = await countResponse.json();
          const count = countData?.data?.Aggregate?.[classItem.class]?.[0]?.meta?.count || 0;
          
          return {
            ...classItem,
            objectCount: count
          };
        } catch (error) {
          console.error(`Error fetching count for ${classItem.class}:`, error);
          return {
            ...classItem,
            objectCount: 0
          };
        }
      })
    );

    return new Response(
      JSON.stringify({ classes: classesWithCounts }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in get-schema function:', error);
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
