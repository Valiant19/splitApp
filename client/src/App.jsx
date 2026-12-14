import "./App.css";
import { Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage/HomePage";
import { FriendsPage } from "./pages/FriendsPage/FriendsPage";
import { GroupsPage } from "./pages/GroupsPage/GroupsPage";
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
      <Route path="/home" element={<HomePage />} />
      <Route path="/" element={<IsValidUser />} />
      <Route
        path="/friends"
        element={<FriendsPage netBalance={netBalance} />}
      />
      <Route path="/groups" element={<GroupsPage netBalance={netBalance} />} />
      <Route path="/add-expense" element={<AddExpenseForm />} />
    </Routes>
  );
}

export default App;
