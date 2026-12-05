import React from "react";
import { InstitutionMemo } from "../types/memos.types";
import { getMemoColumns } from "./memo-columns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table";

const getMemoId = (memo: InstitutionMemo) => memo.id;

interface MemosTableProps {
  memos: InstitutionMemo[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onView: (memo: InstitutionMemo) => void;
}

export function MemosTable({
  memos,
  isLoading,
  isError,
  onRetry,
  onView,
}: MemosTableProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const columns = React.useMemo(() => getMemoColumns({ onView }), [onView]);

  return (
    <Card className="border border-border shadow-2xs">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">All memos</CardTitle>
        <CardDescription>
          Every memo sent in your institution. Drafts stay private to their
          authors.
        </CardDescription>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search by title, sender, audience or status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <DataTable
          columns={columns}
          data={memos}
          getRowId={getMemoId}
          globalFilter={searchQuery}
          isLoading={isLoading}
          isError={isError}
          errorMessage="Failed to load memos"
          onRetry={onRetry}
          emptyState={
            <div className="flex flex-col items-center justify-center space-y-2 text-center">
              <FileText className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No memos found
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {searchQuery
                  ? `No memos match "${searchQuery}".`
                  : "Memos appear here once someone in your institution sends one from the mobile app."}
              </p>
            </div>
          }
        />
      </CardContent>
    </Card>
  );
}
