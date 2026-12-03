import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Link, useNavigate } from "react-router-dom";
import { Icons } from "./icons";
import { ArrowRight, ChevronsUpDown, Settings } from "lucide-react";

export function UserProfile({ variant = "compact" }: { variant?: "compact" | "sidebar" }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  if (!isAuthenticated || !user) {
    if (variant === "sidebar") {
      return (
        <div className="px-1">
          <p className="text-sm font-semibold text-stone-900">Keep your progress</p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">Sign in to save and sync your household plan.</p>
          <Button asChild className="mt-3 min-h-12 w-full justify-between rounded-xl px-4">
            <Link to="/login"><span>Sign in</span><ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </Button>
        </div>
      );
    }
    return (
      <Button 
        variant="outline" 
        onClick={() => navigate("/login")}
        className="min-h-11"
        size="sm"
      >
        <Icons.user className="mr-2 h-4 w-4" />
        Sign in
      </Button>
    );
  }

  // Get initials from user's name
  const getInitials = (name: string) => {
    if (!name) return "U"; // Default initial if no name
    
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };
  
  const goToAccount = () => {
    navigate("/account");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-label={`Account menu for ${user.name}`} className={variant === "sidebar" ? "h-auto min-h-16 w-full justify-start gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/70" : "relative h-11 w-11 rounded-full"}>
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          {variant === "sidebar" && <><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-stone-900">{user.name}</span><span className="block text-xs font-normal text-stone-600">Account & preferences</span></span><ChevronsUpDown aria-hidden="true" className="h-4 w-4 shrink-0 text-stone-500" /></>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 max-w-[calc(100vw-2rem)]" side={variant === "sidebar" ? "top" : "bottom"} sideOffset={8} align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="break-words text-sm font-medium leading-snug">{user.name}</p>
            <p className="break-words text-xs leading-snug text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11" onClick={goToAccount}>
          <Icons.user className="mr-2 h-4 w-4" />
          <span>Account settings</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11" onClick={() => navigate("/workspaces")}>
          <Settings className="mr-2 h-4 w-4" />
          <span>Workspaces & preferences</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11" onClick={handleLogout}>
          <Icons.logout className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
