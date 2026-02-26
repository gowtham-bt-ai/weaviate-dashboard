import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Layers, RefreshCw, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface Collection {
  class: string;
  description?: string;
  properties?: Array<{ name: string; dataType: string[] }>;
  objectCount?: number;
}

interface CollectionsListProps {
  collections: Collection[];
  selectedCollection: string | null;
  onSelectCollection: (className: string) => void;
  onRefresh: () => void;
  onDeleteCollection: (className: string) => void;
  isLoading: boolean;
}

export const CollectionsList = ({
  collections,
  selectedCollection,
  onSelectCollection,
  onRefresh,
  onDeleteCollection,
  isLoading,
}: CollectionsListProps) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <CardTitle>Collections</CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <CardDescription>
          {collections.length} collection{collections.length !== 1 ? "s" : ""} available
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-2">
            {collections.map((collection) => (
              <div
                key={collection.class}
                className={`p-3 rounded-lg border transition-all ${
                  selectedCollection === collection.class
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <button
                    onClick={() => onSelectCollection(collection.class)}
                    className="flex-1 text-left"
                  >
                    <span className="font-medium text-foreground">{collection.class}</span>
                  </button>
                  <div className="flex items-center gap-2">
                    {collection.objectCount !== undefined && (
                      <Badge variant="default">
                        {collection.objectCount}
                      </Badge>
                    )}
                    {collection.properties && (
                      <Badge variant="secondary">
                        {collection.properties.length} props
                      </Badge>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Collection</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{collection.class}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => onDeleteCollection(collection.class)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                {collection.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {collection.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
