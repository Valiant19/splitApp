import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { HomeBody } from "./HomeBody";

export function HomePage() {
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Home" />
      <HomeBody />
      <Footer />
    </div>
  );
}
