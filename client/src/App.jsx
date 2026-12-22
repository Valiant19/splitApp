import "./App.css";
import { useEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AccountPage } from "./pages/AccountPage/AccountPage";
import { FriendsPage } from "./pages/FriendsPage/FriendsPage";
import { GroupsPage } from "./pages/GroupsPage/GroupsPage";
import { GroupDetailsPage } from "./pages/GroupsPage/GroupDetailsPage";
import { TransactionDetailsPage } from "./pages/GroupsPage/TransactionDetailsPage";
import { AddGroupPage } from "./pages/GroupsPage/AddGroupPage";
import { SignUpPage } from "./pages/Authentication/SignUpPage";
import { LogInPage } from "./pages/Authentication/LogInPage";
import { IsVerified } from "./pages/Authentication/IsVerifiedPage";
import IsValidUser from "./pages/Authentication/IsValidUser";

function App() {
  const netBalance = -100;
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "splitapp-email-verified") {
        window.location.replace("/groups");
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("verified") !== "1") return;

    window.localStorage.setItem("splitapp-email-verified", String(Date.now()));
    navigate("/groups", { replace: true });
  }, [location.search, navigate]);

  return (
    <Routes>
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route path="/log-in" element={<LogInPage />} />
      <Route path="/verify-email" element={<IsVerified />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/" element={<IsValidUser />} />
      <Route
        path="/friends"
        element={<FriendsPage />}
      />
      <Route path="/groups" element={<GroupsPage netBalance={netBalance} />} />
      <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
      <Route
        path="/groups/:groupId/transactions/:transactionId"
        element={<TransactionDetailsPage />}
      />
      <Route path="/add-group" element={<AddGroupPage />} />
    </Routes>
  );
}

export default App;
