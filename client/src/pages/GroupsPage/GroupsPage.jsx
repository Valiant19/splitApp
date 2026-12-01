import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { GroupsBody } from "./GroupsBody";

export function GroupsPage({netBalance}) {
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Groups" />
      <GroupsBody netBalance={netBalance}/>
      <Footer />
    </div>
  );
}

