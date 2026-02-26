import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConnectionForm } from "@/components/ConnectionForm";
import { CollectionsList } from "@/components/CollectionsList";
import { ObjectsViewer } from "@/components/ObjectsViewer";
import { CreateCollectionDialog } from "@/components/CreateCollectionDialog";
import { CreateObjectDialog } from "@/components/CreateObjectDialog";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

const Index = () => {
  const [connectionUrl, setConnectionUrl] = useState<string | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const handleConnect = async (host: string, port: string) => {
    const url = `http://${host}:${port}/v1`;
    
    console.log('Attempting to connect to:', url);
    
    try {
      // Test connection directly to Weaviate
      const response = await fetch(`${url}/schema`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to connect: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Connected successfully, schema:', data);
      
      setConnectionUrl(url);
      toast.success("Connected to Weaviate successfully!");
    } catch (error) {
      console.error("Connection error:", error);
      toast.error("Failed to connect to Weaviate. Please check your connection details and ensure the server is running.");
    }
  };

  const { data: collections = [], isLoading: collectionsLoading, refetch: refetchCollections } = useQuery({
    queryKey: ["collections", connectionUrl],
    queryFn: async () => {
      if (!connectionUrl) return [];
      
      const response = await fetch(`${connectionUrl}/schema`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch schema');
      }
      
      const data = await response.json();
      const classes = data.classes || [];
      
      // Fetch object counts for each collection
      const classesWithCounts = await Promise.all(
        classes.map(async (classItem: any) => {
          try {
            const countResponse = await fetch(`${connectionUrl}/graphql`, {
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
      
      return classesWithCounts;
    },
    enabled: !!connectionUrl,
  });

  const { data: objectsData, isLoading: objectsLoading, error: objectsError, refetch: refetchObjects } = useQuery({
    queryKey: ["objects", connectionUrl, selectedCollection, currentPage],
    queryFn: async () => {
      if (!connectionUrl || !selectedCollection) return { objects: [], totalCount: 0 };
      
      // Get the schema to know what properties exist
      const schemaResponse = await fetch(`${connectionUrl}/schema/${selectedCollection}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!schemaResponse.ok) {
        throw new Error('Failed to fetch schema');
      }

      const schemaData = await schemaResponse.json();
      const properties = schemaData.properties || [];
      
      // Build property fields for GraphQL query
      const propertyFields = properties.map((prop: any) => prop.name).join('\n                ');

      // Fetch total count
      const aggregateResponse = await fetch(`${connectionUrl}/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            {
              Aggregate {
                ${selectedCollection} {
                  meta {
                    count
                  }
                }
              }
            }
          `
        })
      });

      const aggregateData = await aggregateResponse.json();
      const totalCount = aggregateData?.data?.Aggregate?.[selectedCollection]?.[0]?.meta?.count || 0;

      // Fetch objects
      const response = await fetch(`${connectionUrl}/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            {
              Get {
                ${selectedCollection}(limit: ${itemsPerPage}, offset: ${(currentPage - 1) * itemsPerPage}) {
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
        throw new Error('Failed to fetch objects');
      }

      const data = await response.json();
      const objects = data.data?.Get?.[selectedCollection] || [];
      
      return {
        objects,
        totalCount
      };
    },
    enabled: !!connectionUrl && !!selectedCollection,
  });

  const objects = objectsData?.objects || [];
  const totalCount = objectsData?.totalCount || 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handleCreateCollection = async (className: string, properties: any[], vectorizer: string) => {
    try {
      const schema = {
        class: className,
        vectorizer: vectorizer,
        properties: properties
      };

      const response = await fetch(`${connectionUrl}/schema`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(schema),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      toast.success(`Collection "${className}" created successfully!`);
      refetchCollections();
    } catch (error) {
      toast.error("Failed to create collection");
      console.error("Create collection error:", error);
    }
  };

  const handleDeleteCollection = async (className: string) => {
    try {
      const response = await fetch(`${connectionUrl}/schema/${className}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      toast.success(`Collection "${className}" deleted successfully!`);
      if (selectedCollection === className) {
        setSelectedCollection(null);
      }
      refetchCollections();
    } catch (error) {
      toast.error("Failed to delete collection");
      console.error("Delete collection error:", error);
    }
  };

  const handleCreateObject = async (properties: Record<string, any>) => {
    try {
      const objectData = {
        class: selectedCollection,
        properties: properties
      };

      const response = await fetch(`${connectionUrl}/objects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(objectData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      toast.success("Object created successfully!");
      refetchObjects();
    } catch (error) {
      toast.error("Failed to create object");
      console.error("Create object error:", error);
    }
  };

  const handleDeleteObject = async (objectId: string) => {
    try {
      const response = await fetch(`${connectionUrl}/objects/${objectId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      toast.success("Object deleted successfully!");
      refetchObjects();
    } catch (error) {
      toast.error("Failed to delete object");
      console.error("Delete object error:", error);
    }
  };

  const handleDisconnect = () => {
    setConnectionUrl(null);
    setSelectedCollection(null);
    toast.info("Disconnected from Weaviate");
  };

  if (!connectionUrl) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Weaviate Dashboard</h1>
            <p className="text-muted-foreground">Connect to your Weaviate instance to explore collections and objects</p>
          </div>
          <ConnectionForm onConnect={handleConnect} isConnecting={false} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Weaviate Dashboard</h1>
            <p className="text-sm text-muted-foreground">Connected to {connectionUrl}</p>
          </div>
          <Button variant="outline" onClick={handleDisconnect}>
            <LogOut className="h-4 w-4 mr-2" />
            Disconnect
          </Button>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <CreateCollectionDialog onCreateCollection={handleCreateCollection} />
            <CollectionsList
              collections={collections}
              selectedCollection={selectedCollection}
              onSelectCollection={(collection) => {
                setSelectedCollection(collection);
                setCurrentPage(1);
              }}
              onRefresh={refetchCollections}
              onDeleteCollection={handleDeleteCollection}
              isLoading={collectionsLoading}
            />
          </div>
          
          <div className="space-y-4">
            {selectedCollection && collections.find(c => c.class === selectedCollection) && (
              <CreateObjectDialog
                collectionName={selectedCollection}
                properties={collections.find(c => c.class === selectedCollection)?.properties || []}
                onCreateObject={handleCreateObject}
              />
            )}
            <ObjectsViewer
              collectionName={selectedCollection}
              objects={objects}
              isLoading={objectsLoading}
              error={objectsError ? "Failed to load objects" : null}
              onDeleteObject={handleDeleteObject}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalCount={totalCount}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
