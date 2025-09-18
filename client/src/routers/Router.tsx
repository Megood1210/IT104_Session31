import { createBrowserRouter } from "react-router-dom";
import ListPost from "../components/ListPost";

export const routers = createBrowserRouter([
    {
        path:"/list-post",
        element: <ListPost></ListPost>
    }
])