import { lazy, Suspense, useContext } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import RequireAdmin from "./components/auth/RequireAdmin";
import RequireAuth from "./components/auth/RequireAuth";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { AuthContext } from "./contexts/AuthContext";
import Landing from "./pages/Landing";
import ForgotPassword from "./pages/ForgotPassword";
import Login from "./pages/Login";
import Categories from "./pages/Categories";
import CategoryEditor from "./pages/CategoryEditor";
import PostDetail from "./pages/PostDetail";
import Posts from "./pages/Posts";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import StatusMessage from "./components/ui/StatusMessage";
import { routes } from "./routes";

// The editor is large and only writers need it, so it loads when they open the write page.
const PostEditor = lazy(() => import("./pages/PostEditor"));

function App() {
  const auth = useContext(AuthContext);
  const { pathname } = useLocation();
  // Logged-out visitors see the landing page at "/", which gets the full footer.
  const showLanding = pathname === routes.home && !auth?.isAuthenticated;

  return (
    <>
      <Header />
      <main className="flex-1">
        <Suspense fallback={<StatusMessage>Loading…</StatusMessage>}>
        <Routes>
          {/* Logged-out visitors get the landing page; logged-in users get the feed. */}
          <Route path={routes.home} element={showLanding ? <Landing /> : <Posts />} />
          <Route path={routes.posts} element={<Posts />} />
          <Route
            path={routes.newPost}
            element={
              <RequireAuth>
                <PostEditor />
              </RequireAuth>
            }
          />
          <Route
            path={routes.editPost}
            element={
              <RequireAuth>
                <PostEditor />
              </RequireAuth>
            }
          />
          <Route path={routes.post} element={<PostDetail />} />
          <Route path={routes.categories} element={<Categories />} />
          <Route
            path={routes.newCategory}
            element={
              <RequireAdmin>
                <CategoryEditor />
              </RequireAdmin>
            }
          />
          <Route
            path={routes.editCategory}
            element={
              <RequireAdmin>
                <CategoryEditor />
              </RequireAdmin>
            }
          />
          <Route path={routes.login} element={<Login />} />
          <Route path={routes.register} element={<Register />} />
          <Route path={routes.forgotPassword} element={<ForgotPassword />} />
          <Route path={routes.resetPassword} element={<ResetPassword />} />
        </Routes>
        </Suspense>
      </main>
      <Footer minimal={!showLanding} />
    </>
  );
}

export default App;
