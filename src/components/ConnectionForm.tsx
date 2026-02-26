import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database } from "lucide-react";

interface ConnectionFormProps {
  onConnect: (host: string, port: string) => void;
  isConnecting: boolean;
}

export const ConnectionForm = ({ onConnect, isConnecting }: ConnectionFormProps) => {
  const [host, setHost] = useState(() => {
    return localStorage.getItem('weaviate_host') || "172.188.121.127";
  });
  const [port, setPort] = useState(() => {
    return localStorage.getItem('weaviate_port') || "8080";
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Save to localStorage for next time
    localStorage.setItem('weaviate_host', host);
    localStorage.setItem('weaviate_port', port);
    onConnect(host, port);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Database className="h-6 w-6 text-primary" />
          <CardTitle>Connect to Weaviate</CardTitle>
        </div>
        <CardDescription>
          Enter the IP address and port of your Weaviate instance
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="host">Host / IP Address</Label>
            <Input
              id="host"
              placeholder="e.g., localhost or 192.168.1.100"
              value={host}
              onChange={(e) => setHost(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="port">Port</Label>
            <Input
              id="port"
              placeholder="e.g., 8080"
              value={port}
              onChange={(e) => setPort(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isConnecting}>
            {isConnecting ? "Connecting..." : "Connect"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
