import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { GroupsBody } from "./GroupsBody";

export function GroupsPage() {
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Groups" />
      <GroupsBody/>
      <Footer />
    </div>
  );
}

