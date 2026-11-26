import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex h-[70vh] w-full items-center justify-center p-4">
      <Card className="max-w-md w-full border-destructive/30 shadow-sm text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-bold">
            401 - Unauthorized
          </CardTitle>
          <CardDescription>
            You do not have the required administrative permissions to access
            this console area.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <Button render={<Link href="/login" />} className="w-full">
            Return to Sign In
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
