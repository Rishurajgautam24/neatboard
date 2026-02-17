import { StyleSheet } from "@react-pdf/renderer";

export const baseStyles = StyleSheet.create({
  page: {
    paddingTop: "20mm",
    paddingBottom: "20mm",
    paddingLeft: "20mm",
    paddingRight: "20mm",
  },
  bulletItem: {
    flexDirection: "row",
    marginBottom: 2,
  },
  bulletDot: {
    width: 10,
    fontSize: 10,
  },
});
