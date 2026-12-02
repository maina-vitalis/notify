import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { Check, Search } from "@/components/icons";
import type { DepartmentOption } from "../types";

// Long lists get a search box; short ones are easier to scan without it
const SEARCH_THRESHOLD = 8;

interface DepartmentPickerProps {
  departments: DepartmentOption[];
  selectedId: string | null;
  onSelect: (departmentId: string) => void;
  error?: string;
}

export function DepartmentPicker({
  departments,
  selectedId,
  onSelect,
  error,
}: DepartmentPickerProps) {
  const [query, setQuery] = useState("");

  const filteredDepartments = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q),
    );
  }, [departments, query]);

  return (
    <View className="gap-3">
      {departments.length > SEARCH_THRESHOLD ? (
        <View className="relative justify-center">
          <Input
            placeholder="Search departments"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            className="pl-11"
          />
          <View className="absolute left-4 pointer-events-none">
            <Search size={16} className="text-muted-foreground" />
          </View>
        </View>
      ) : null}

      <View className="gap-2" role="radiogroup">
        {filteredDepartments.map((department) => {
          const isSelected = department.id === selectedId;
          return (
            <Pressable
              key={department.id}
              onPress={() => onSelect(department.id)}
              role="radio"
              accessibilityState={{ selected: isSelected }}
              className={`flex-row items-center gap-3 px-4 py-3 rounded-2xl border ${
                isSelected
                  ? "border-primary bg-primary/10"
                  : error
                    ? "border-destructive/60 bg-card"
                    : "border-border bg-card"
              }`}
            >
              <View
                className={`h-5 w-5 rounded-full border items-center justify-center ${
                  isSelected ? "bg-primary border-primary" : "border-border"
                }`}
              >
                {isSelected ? (
                  <Check
                    size={12}
                    className="text-primary-foreground"
                    strokeWidth={3}
                  />
                ) : null}
              </View>
              <Text className="text-foreground text-sm font-medium flex-1">
                {department.name}
              </Text>
              <Text className="text-muted-foreground text-xs font-semibold uppercase">
                {department.code}
              </Text>
            </Pressable>
          );
        })}

        {filteredDepartments.length === 0 ? (
          <Text className="text-muted-foreground text-sm text-center py-4">
            No departments match &ldquo;{query}&rdquo;
          </Text>
        ) : null}
      </View>

      {error ? (
        <Text className="text-destructive text-xs font-medium ml-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
