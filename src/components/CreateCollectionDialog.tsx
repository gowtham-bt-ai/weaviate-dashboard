import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Property {
  name: string;
  dataType: string[];
}

interface CreateCollectionDialogProps {
  onCreateCollection: (className: string, properties: Property[], vectorizer: string) => Promise<void>;
}

export const CreateCollectionDialog = ({ onCreateCollection }: CreateCollectionDialogProps) => {
  const [open, setOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [vectorizer, setVectorizer] = useState("none");
  const [properties, setProperties] = useState<Property[]>([{ name: "", dataType: ["text"] }]);

  const handleAddProperty = () => {
    setProperties([...properties, { name: "", dataType: ["text"] }]);
  };

  const handleRemoveProperty = (index: number) => {
    setProperties(properties.filter((_, i) => i !== index));
  };

  const handlePropertyChange = (index: number, field: keyof Property, value: string | string[]) => {
    const newProperties = [...properties];
    newProperties[index] = { ...newProperties[index], [field]: value };
    setProperties(newProperties);
  };

  const handleSubmit = async () => {
    if (!className || properties.some(p => !p.name)) return;
    
    await onCreateCollection(className, properties, vectorizer);
    setOpen(false);
    setClassName("");
    setVectorizer("none");
    setProperties([{ name: "", dataType: ["text"] }]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Create Collection
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Collection</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="className">Collection Name</Label>
            <Input
              id="className"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="MyCollection"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="vectorizer">Vectorizer</Label>
            <Select value={vectorizer} onValueChange={setVectorizer}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="text2vec-contextionary">text2vec-contextionary</SelectItem>
                <SelectItem value="text2vec-transformers">text2vec-transformers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Properties</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddProperty}>
                <Plus className="h-3 w-3 mr-1" />
                Add Property
              </Button>
            </div>
            
            <div className="space-y-2">
              {properties.map((property, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <Input
                      placeholder="Property name"
                      value={property.name}
                      onChange={(e) => handlePropertyChange(index, "name", e.target.value)}
                    />
                  </div>
                  <div className="w-32">
                    <Select 
                      value={property.dataType[0]} 
                      onValueChange={(value) => handlePropertyChange(index, "dataType", [value])}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="int">Integer</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="boolean">Boolean</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {properties.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveProperty(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleSubmit} className="w-full">
            Create Collection
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
