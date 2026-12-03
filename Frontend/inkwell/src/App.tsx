import { useContext } from "react";
import { Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { AuthContext } from "./contexts/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Posts from "./pages/Posts";
import { routes } from "./routes";

function App() {
  const auth = useContext(AuthContext);

  return (
    <>
      <Header />
      <main className="flex-1">
        <Routes>
          {/* Logged-out visitors get the landing page; logged-in users get the feed. */}
          <Route path={routes.home} element={auth?.isAuthenticated ? <Posts /> : <Landing />} />
          <Route path={routes.posts} element={<Posts />} />
          <Route path={routes.login} element={<Login />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
