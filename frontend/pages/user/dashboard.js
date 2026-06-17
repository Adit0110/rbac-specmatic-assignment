import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { LogOut, Plus, Edit2, Trash2, Calendar, FileText, UserCircle } from "lucide-react";

export default function UserDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState(null);

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    try {
      const userRes = await fetch("http://localhost:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!userRes.ok) {
        localStorage.removeItem("token");
        router.push("/");
        return;
      }

      const userData = await userRes.json();
      setUser(userData.user);

      if (userData.user.role !== "user") {
        router.push("/unauthorized");
        return;
      }

      fetchPosts();
    } catch (err) {
      toast.error("Failed to authenticate session");
      router.push("/");
    }
  };

  const fetchPosts = async () => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/posts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setPosts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  };

  const createPost = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content cannot be empty");
      return;
    }

    if (title.length < 5) {
      toast.error("Title must be at least 5 characters long");
      return;
    }

    const token = localStorage.getItem("token");
    setSubmitting(true);
    const toastId = toast.loading("Publishing post...");

    try {
      const res = await fetch("http://localhost:5000/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        setTitle("");
        setContent("");
        await fetchPosts();
        toast.success("Post published successfully!", { id: toastId });
      } else {
        toast.error("Failed to create post", { id: toastId });
      }
    } catch (err) {
      toast.error("Error creating post", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const updatePost = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required");
      return;
    }

    if (title.length < 5) {
      toast.error("Title must be at least 5 characters");
      return;
    }

    const token = localStorage.getItem("token");
    setSubmitting(true);
    const toastId = toast.loading("Saving changes...");

    try {
      const res = await fetch(`http://localhost:5000/api/posts/${editingPost.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        setEditingPost(null);
        setTitle("");
        setContent("");
        await fetchPosts();
        toast.success("Post updated successfully!", { id: toastId });
      } else {
        toast.error("Failed to update post", { id: toastId });
      }
    } catch (err) {
      toast.error("Error updating post", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const deletePost = async (postId) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <span className="font-semibold text-white">Delete this post forever?</span>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            onClick={async () => {
              toast.dismiss(t.id);
              await confirmDelete(postId);
            }}
          >
            Yes, Delete
          </button>
          <button
            className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </button>
        </div>
      </div>
    ), { duration: 5000 });
  };

  const confirmDelete = async (postId) => {
    const token = localStorage.getItem("token");
    const toastId = toast.loading("Deleting post...");

    try {
      const res = await fetch(`http://localhost:5000/api/posts/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        await fetchPosts();
        toast.success("Post deleted permanently", { id: toastId });
      } else {
        toast.error("Failed to delete post", { id: toastId });
      }
    } catch (err) {
      toast.error("Error deleting post", { id: toastId });
    }
  };

  const startEdit = (post) => {
    setEditingPost(post);
    setTitle(post.title);
    setContent(post.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast("Editing mode enabled", { icon: "✍️" });
  };

  const cancelEdit = () => {
    setEditingPost(null);
    setTitle("");
    setContent("");
    toast.success("Edit cancelled");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading your space...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pb-12">
      {/* Premium Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-10 border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-[#667eea] to-[#764ba2] p-2 rounded-full text-white shadow-md">
              <UserCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-gray-800 leading-tight">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        
        {/* Editor Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-10 transition-all hover:shadow-md">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              {editingPost ? <Edit2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              {editingPost ? "Edit Your Post" : "Draft a New Post"}
            </h2>
          </div>

          <div className="space-y-4">
            <input
              className="w-full text-xl font-semibold px-4 py-3 border-0 border-b-2 border-gray-100 focus:ring-0 focus:border-[#667eea] transition-colors bg-transparent placeholder-gray-300"
              placeholder="Give your post a catchy title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
            />

            <textarea
              className="w-full min-h-[150px] px-4 py-3 border-0 focus:ring-0 resize-y bg-transparent text-gray-700 placeholder-gray-400 leading-relaxed"
              placeholder="What's on your mind? Share your thoughts..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={submitting}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
              {editingPost ? (
                <>
                  <button onClick={cancelEdit} className="btn-secondary px-6" disabled={submitting}>
                    Cancel
                  </button>
                  <button onClick={updatePost} className="btn-primary w-auto px-8" disabled={submitting}>
                    {submitting ? "Saving..." : "Save Changes"}
                  </button>
                </>
              ) : (
                <button onClick={createPost} className="btn-primary w-auto px-8 flex items-center gap-2" disabled={submitting}>
                  <Plus className="w-4 h-4" />
                  {submitting ? "Publishing..." : "Publish Post"}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Feed Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white drop-shadow-md">Your Feed</h2>
            <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
              {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl p-12 text-center text-white">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-10 h-10 text-white opacity-80" />
              </div>
              <h3 className="text-xl font-bold mb-2">It's quiet here...</h3>
              <p className="opacity-80">Be the first to share your thoughts using the editor above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col transition-transform hover:-translate-y-1 hover:shadow-lg group"
                >
                  <h3 className="text-xl font-bold text-gray-800 mb-3 leading-tight">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-6 flex-grow line-clamp-4 leading-relaxed">
                    {post.content}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                    <div className="flex items-center text-xs text-gray-400 gap-3">
                      <span className="flex items-center gap-1">
                        <UserCircle className="w-3 h-3" />
                        {post.author_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEdit(post)}
                        className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deletePost(post.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}