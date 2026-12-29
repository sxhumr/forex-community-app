import { lazy } from "react";
import ChatSkeleton from "../features/chat/ChatSkeleton";
import LibrarySkeleton from "../features/content/LibrarySkeleton";
import MembersSkeleton from "../features/members/MembersSkeleton";

const loadChat = () => import("../features/chat/ChatPage");
const loadLibrary = () => import("../features/content/LibraryPage");

export const ChatPage = lazy(loadChat);
export const LibraryPage = lazy(loadLibrary);
export const MembersPage = lazy(() => import("../features/members/MembersPage"));

/** Shown while a page's code loads. Dashboard and Settings are part of the main bundle. */
export const PAGE_SKELETONS = {
  "/home": ChatSkeleton,
  "/library": LibrarySkeleton,
  "/members": MembersSkeleton,
};

/** Fetches the pages people usually open next, so switching to them is instant. */
export function preloadPages() {
  for (const load of [loadChat, loadLibrary]) {
    load().catch(() => {}); // Opening the page tries again
  }
}
