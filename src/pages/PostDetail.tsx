import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Heart, Bookmark, Flag, Send } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface Post {
  id: string;
  title: string;
  description: string;
  category: string;
  total_calories: number;
  ingredients: any;
  image_url: string;
  user_id: string;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  profiles: {
    username: string;
  } | null;
}

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
      } else {
        setCurrentUserId(session.user.id);
      }
    };
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (id && currentUserId) {
      fetchPost();
      fetchComments();
      checkLikeStatus();
      checkSaveStatus();
      fetchLikeCount();
    }
  }, [id, currentUserId]);

  const fetchPost = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching post:", error);
      toast.error("Failed to load post");
    } else {
      setPost(data);
    }
    setLoading(false);
  };

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from("comments")
      .select(`
        id,
        content,
        created_at,
        user_id,
        profiles!comments_user_id_fkey (
          username
        )
      `)
      .eq("post_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching comments:", error);
    } else {
      setComments((data as any) || []);
    }
  };

  const checkLikeStatus = async () => {
    const { data } = await supabase
      .from("likes")
      .select("*")
      .eq("post_id", id)
      .eq("user_id", currentUserId)
      .maybeSingle();

    setIsLiked(!!data);
  };

  const checkSaveStatus = async () => {
    const { data } = await supabase
      .from("saved_posts")
      .select("*")
      .eq("post_id", id)
      .eq("user_id", currentUserId)
      .maybeSingle();

    setIsSaved(!!data);
  };

  const fetchLikeCount = async () => {
    const { count } = await supabase
      .from("likes")
      .select("*", { count: "exact", head: true })
      .eq("post_id", id);

    setLikeCount(count || 0);
  };

  const handleLike = async () => {
    if (!currentUserId) return;

    if (isLiked) {
      await supabase.from("likes").delete().eq("post_id", id).eq("user_id", currentUserId);
      setIsLiked(false);
      setLikeCount((prev) => prev - 1);
    } else {
      await supabase.from("likes").insert({ post_id: id, user_id: currentUserId });
      setIsLiked(true);
      setLikeCount((prev) => prev + 1);
    }
  };

  const handleSave = async () => {
    if (!currentUserId) return;

    if (isSaved) {
      await supabase.from("saved_posts").delete().eq("post_id", id).eq("user_id", currentUserId);
      setIsSaved(false);
      toast.success("Post removed from saved");
    } else {
      await supabase.from("saved_posts").insert({ post_id: id, user_id: currentUserId });
      setIsSaved(true);
      toast.success("Post saved successfully");
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !currentUserId) return;

    const { error } = await supabase
      .from("comments")
      .insert({ post_id: id, user_id: currentUserId, content: newComment });

    if (error) {
      toast.error("Failed to add comment");
    } else {
      setNewComment("");
      fetchComments();
      toast.success("Comment added");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Post not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <div className="aspect-video overflow-hidden rounded-t-lg">
            <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
          </div>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold">{post.title}</h1>
              <div className="flex gap-2">
                <Button
                  variant={isLiked ? "default" : "outline"}
                  size="icon"
                  onClick={handleLike}
                >
                  <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
                </Button>
                <Button
                  variant={isSaved ? "default" : "outline"}
                  size="icon"
                  onClick={handleSave}
                >
                  <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
                </Button>
                <Button variant="outline" size="icon">
                  <Flag className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <p className="text-muted-foreground">{post.description}</p>

            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="capitalize">
                {post.category}
              </Badge>
              <span className="text-sm">
                <span className="font-medium">{likeCount}</span> likes
              </span>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-success mb-2">Ingredients:</h2>
              <ul className="space-y-1">
                {post.ingredients?.map((ingredient, index) => (
                  <li key={index} className="text-foreground">
                    {ingredient.name} ({ingredient.amount}), {ingredient.calories} kcal
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-success">
                Total Calories: <span className="text-calorie">{post.total_calories} kcal</span>
              </h2>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="text-xl font-semibold">Comments</h2>
            <div className="flex gap-2">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleAddComment} size="icon">
                <Send className="h-5 w-5" />
              </Button>
            </div>
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="p-3 bg-muted rounded-lg">
                  <p className="font-medium text-sm">{comment.profiles?.username || "Anonymous"}</p>
                  <p className="text-sm text-muted-foreground mt-1">{comment.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PostDetail;
