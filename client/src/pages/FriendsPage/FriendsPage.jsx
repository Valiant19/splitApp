import { useContext } from "react";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { FriendsBody } from "./FriendsBody";

import { UserContext } from "../../context/UserContext";

export function FriendsPage() {
  const { user } = useContext(UserContext);
  console.log(user);
  if (!user) {
    return <p>Loading...</p>;
  }
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Friends" />
      <FriendsBody userId={user._id}/>
      <Footer />
    </div>
  );
}

