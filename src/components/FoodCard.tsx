import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface FoodCardProps {
  id: string;
  title: string;
  category: string;
  totalCalories: number;
  imageUrl: string;
}

export function FoodCard({ id, title, category, totalCalories, imageUrl }: FoodCardProps) {
  return (
    <Link to={`/post/${id}`}>
      <Card className="group overflow-hidden transition-all hover:scale-[1.02] hover:shadow-lg cursor-pointer">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform group-hover:scale-110"
          />
        </div>
        <CardContent className="p-4 space-y-2">
          <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="capitalize">
              {category}
            </Badge>
            <span className="text-sm font-medium text-calorie">
              {totalCalories} kcal
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
