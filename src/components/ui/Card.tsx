import { Pressable, View, type ViewProps } from "react-native";
import { colors, radius, space } from "@/constants/theme";

export function Card({
  style,
  onPress,
  ...props
}: ViewProps & { onPress?: () => void }) {
  const base = {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
  };
  if (onPress)
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          base,
          pressed && { opacity: 0.7 },
          style as object,
        ]}
      >
        {props.children}
      </Pressable>
    );
  return <View {...props} style={[base, style]} />;
}
