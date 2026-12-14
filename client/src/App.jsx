import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { HomePage } from "./pages/HomePage/HomePage";
import { FriendsPage } from "./pages/FriendsPage/FriendsPage";
import { GroupsPage } from "./pages/GroupsPage/GroupsPage";
import { AddExpenseForm } from "./components/AddExpenseForm";
import { SignUpPage } from "./pages/Authentication/SignUpPage";
import { IsVerified } from "./pages/Authentication/IsVerifiedPage";

function App() {
  const netBalance = -100;
  return (
    <Routes>
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route path="/verify-email" element={<IsVerified />} />
      <Route path="/" element={<HomePage />} />
      <Route
        path="/friends"
        element={<FriendsPage netBalance={netBalance} />}
      />
      <Route path="/groups" element={<GroupsPage netBalance={netBalance} />} />
      <Route path="/add-expense" element={<AddExpenseForm />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
