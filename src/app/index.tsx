import { Redirect, type Href } from "expo-router";
import { useAuth } from "../contexts/AuthContext";

export default function Index() {
  const { isAdmin } = useAuth();
  return <Redirect href={(isAdmin ? "/admin" : "/(tabs)/home") as Href} />;
}
