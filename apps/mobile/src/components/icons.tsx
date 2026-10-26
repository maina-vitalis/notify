import { View, Text } from "react-native";
import { cn } from "@/lib/utils";

interface IconProps {
  size?: number;
  color?: string;
  className?: string;
}

export function MailIcon({
  size = 18,
  color = "currentColor",
  className,
}: IconProps) {
  return (
    <View
      style={{ width: size, height: size * 0.75 }}
      className={cn(
        "items-center justify-center rounded-[3px] border border-current",
        className,
      )}
    >
      <View
        style={{
          width: size * 0.6,
          height: 1,
          backgroundColor: color,
          transform: [{ rotate: "25deg" }, { translateX: -size * 0.1 }],
        }}
      />
      <View
        style={{
          width: size * 0.6,
          height: 1,
          backgroundColor: color,
          transform: [{ rotate: "-25deg" }, { translateX: size * 0.1 }],
        }}
      />
    </View>
  );
}

export function LockIcon({ size = 18, className }: IconProps) {
  return (
    <View
      style={{ width: size, height: size }}
      className={cn("items-center justify-end", className)}
    >
      <View
        style={{
          width: size * 0.6,
          height: size * 0.45,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          borderWidth: 1.5,
          borderBottomWidth: 0,
          borderColor: "currentColor",
          marginBottom: -1,
        }}
      />
      <View
        style={{
          width: size * 0.85,
          height: size * 0.55,
          borderRadius: 3,
          borderWidth: 1.5,
          borderColor: "currentColor",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 2,
            height: 3,
            backgroundColor: "currentColor",
            borderRadius: 1,
          }}
        />
      </View>
    </View>
  );
}

export function EyeIcon({ size = 18, className }: IconProps) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.6,
        borderRadius: size * 0.3,
        borderWidth: 1.5,
        borderColor: "currentColor",
        alignItems: "center",
        justifyContent: "center",
      }}
      className={className}
    >
      <View
        style={{
          width: size * 0.28,
          height: size * 0.28,
          borderRadius: size * 0.14,
          backgroundColor: "currentColor",
        }}
      />
    </View>
  );
}

export function EyeOffIcon({ size = 18, className }: IconProps) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.6,
        borderRadius: size * 0.3,
        borderWidth: 1.5,
        borderColor: "currentColor",
        alignItems: "center",
        justifyContent: "center",
      }}
      className={className}
    >
      <View
        style={{
          width: size * 1.1,
          height: 1.5,
          backgroundColor: "currentColor",
          transform: [{ rotate: "-40deg" }],
        }}
      />
    </View>
  );
}

export function CheckmarkIcon({ size = 12, className }: IconProps) {
  return (
    <Text
      style={{ fontSize: size, lineHeight: size + 2, fontWeight: "900" }}
      className={cn("text-primary-foreground", className)}
    >
      ✓
    </Text>
  );
}

export function ShieldIcon({ size = 18, className }: IconProps) {
  return (
    <View
      style={{
        width: size,
        height: size * 1.1,
        borderTopLeftRadius: size * 0.3,
        borderTopRightRadius: size * 0.3,
        borderBottomLeftRadius: size * 0.5,
        borderBottomRightRadius: size * 0.5,
        borderWidth: 1.5,
        borderColor: "currentColor",
        alignItems: "center",
        justifyContent: "center",
      }}
      className={className}
    >
      <View
        style={{
          width: 2,
          height: size * 0.4,
          backgroundColor: "currentColor",
        }}
      />
    </View>
  );
}
