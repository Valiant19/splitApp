import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";

export function AccountPage() {
  return (
    <div className="h-dvh flex flex-col">
      <Header page="Account" />
      <div className="flex-1" />
      <Footer />
    </div>
  );
}
