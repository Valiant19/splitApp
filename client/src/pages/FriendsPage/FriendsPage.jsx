import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { FriendsBody } from "./FriendsBody";

export function FriendsPage({netBalance}) {
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Friends" />
      <FriendsBody netBalance={netBalance} />
      <Footer />
    </div>
  );
}

