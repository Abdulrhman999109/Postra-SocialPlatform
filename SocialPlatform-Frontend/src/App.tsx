import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthProvider from "./context/AuthContext";
import NavBar from "./components/NavBar";
import FeedPage from "./pages/Feed";
import NewPostPage from "./pages/newPostPage";
import PostDetailsPage from "./pages/PostDetails";
import UserPostsPage from "./pages/postUserPage";
import ProfilePage from "./pages/Profile";
import RegisterPage from "./pages/Register";
import LoginPage from "./pages/Login";
import Home from "./pages/HomePage";
import Landing from "./pages/Landing";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatPage from "./pages/ChatPage";
import NotificationsPage from "./pages/Notification";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";

export default function App(): JSX.Element {
  return (
    <BrowserRouter>
      <AuthProvider>
        
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/Explore" element={<FeedPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/Privacy" element={<Privacy />} />
          <Route
            path="/post/new"
            element={
              <ProtectedRoute>
                <NewPostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Notification"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/post/:id"
            element={
              <ProtectedRoute>
                <PostDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/:userId"
            element={
              <ProtectedRoute>
                <UserPostsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/HomePage"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Chats"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Chats/u/:otherUserId"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Chats/c/:conversationId"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
