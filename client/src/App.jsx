import "./App.css";
import { Routes, Route } from "react-router-dom";
import { AccountPage } from "./pages/AccountPage/AccountPage";
import { FriendsPage } from "./pages/FriendsPage/FriendsPage";
import { GroupsPage } from "./pages/GroupsPage/GroupsPage";
import { GroupDetailsPage } from "./pages/GroupsPage/GroupDetailsPage";
import { TransactionDetailsPage } from "./pages/GroupsPage/TransactionDetailsPage";
import { AddGroupPage } from "./pages/GroupsPage/AddGroupPage";
import { AddExpenseForm } from "./components/AddExpenseForm";
import { SignUpPage } from "./pages/Authentication/SignUpPage";
import { LogInPage } from "./pages/Authentication/LogInPage";
import { IsVerified } from "./pages/Authentication/IsVerifiedPage";
import IsValidUser from "./pages/Authentication/IsValidUser";

function App() {
  const netBalance = -100;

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
      <Route path="/add-expense" element={<AddExpenseForm />} />
    </Routes>
  );
}

export default App;
