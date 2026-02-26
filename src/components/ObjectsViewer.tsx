import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { FileJson, AlertCircle, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

interface ObjectsViewerProps {
  collectionName: string | null;
  objects: any[];
  isLoading: boolean;
  error: string | null;
  onDeleteObject: (objectId: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalCount: number;
}

export const ObjectsViewer = ({ 
  collectionName, 
  objects, 
  isLoading, 
  error, 
  onDeleteObject, 
  currentPage, 
  totalPages, 
  onPageChange,
  totalCount
}: ObjectsViewerProps) => {
  if (!collectionName) {
    return (
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Objects</CardTitle>
          </div>
          <CardDescription>Select a collection to view its objects</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileJson className="h-5 w-5 text-primary" />
          <CardTitle>Objects</CardTitle>
        </div>
        <div className="flex items-center justify-between">
          <CardDescription>Collection: {collectionName}</CardDescription>
          {!isLoading && !error && (
            <div className="flex gap-2">
              <Badge variant="secondary">
                Page {currentPage}: {objects.length} object{objects.length !== 1 ? "s" : ""}
              </Badge>
              <Badge>Total: {totalCount}</Badge>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[500px]">
            <p className="text-muted-foreground">Loading objects...</p>
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : objects.length === 0 ? (
          <div className="flex items-center justify-center h-[500px]">
            <p className="text-muted-foreground">No objects found in this collection</p>
          </div>
        ) : (
          <>
            <ScrollArea className="h-[450px]">
              <div className="space-y-3 pr-4">
                {objects.map((obj, index) => (
                  <div
                    key={obj.id || index}
                    className="p-4 rounded-lg bg-muted/30 border border-border overflow-x-auto"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground">ID:</span>
                        <p className="text-xs font-mono mt-1">{obj._additional?.id || obj.id || "N/A"}</p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Object</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this object? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => onDeleteObject(obj._additional?.id || obj.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                    
                    {obj._additional?.vector && (
                      <div className="mb-3 overflow-hidden">
                        <span className="text-xs font-semibold text-muted-foreground">Embedding Vector:</span>
                        <div className="overflow-x-auto">
                          <pre className="text-xs font-mono bg-code-bg text-code-text p-2 rounded mt-1 max-h-24 overflow-y-auto w-max">
                            {JSON.stringify(obj._additional.vector, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                    
                    <div className="overflow-hidden">
                      <span className="text-xs font-semibold text-muted-foreground">Properties:</span>
                      <div>
                        <pre className="text-sm font-mono bg-code-bg text-code-text p-3 rounded mt-1 whitespace-pre-wrap break-words">
                          {JSON.stringify(
                            Object.fromEntries(
                              Object.entries(obj).filter(([key]) => key !== '_additional')
                            ),
                            null,
                            2
                          )}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            {totalPages > 1 && (
              <div className="mt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <PaginationItem key={pageNum}>
                          <PaginationLink
                            onClick={() => onPageChange(pageNum)}
                            isActive={currentPage === pageNum}
                            className="cursor-pointer"
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
