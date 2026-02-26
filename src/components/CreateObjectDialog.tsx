import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";

interface CreateObjectDialogProps {
  collectionName: string;
  properties: any[];
  onCreateObject: (properties: Record<string, any>) => Promise<void>;
}

export const CreateObjectDialog = ({ collectionName, properties, onCreateObject }: CreateObjectDialogProps) => {
  const [open, setOpen] = useState(false);
  const [objectProperties, setObjectProperties] = useState<Record<string, any>>({});

  const handlePropertyChange = (propertyName: string, value: any) => {
    setObjectProperties({ ...objectProperties, [propertyName]: value });
  };

  const handleSubmit = async () => {
    await onCreateObject(objectProperties);
    setOpen(false);
    setObjectProperties({});
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Object
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Object in {collectionName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {properties.map((prop) => (
            <div key={prop.name} className="space-y-2">
              <Label htmlFor={prop.name}>
                {prop.name} ({prop.dataType.join(", ")})
              </Label>
              <Input
                id={prop.name}
                type={prop.dataType[0] === "int" || prop.dataType[0] === "number" ? "number" : "text"}
                value={objectProperties[prop.name] || ""}
                onChange={(e) => {
                  const value = prop.dataType[0] === "int" || prop.dataType[0] === "number" 
                    ? parseFloat(e.target.value) 
                    : e.target.value;
                  handlePropertyChange(prop.name, value);
                }}
                placeholder={`Enter ${prop.name}`}
              />
            </div>
          ))}

          <Button onClick={handleSubmit} className="w-full">
            Create Object
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
