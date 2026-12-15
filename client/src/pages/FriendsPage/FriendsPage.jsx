import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { FriendsBody } from "./FriendsBody";

export function FriendsPage() {
  const currentUserId = "6b20b55c9b505b0a9b2d2dcf";
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Friends" />
      <FriendsBody userId={currentUserId}/>
      <Footer />
    </div>
  );
}

