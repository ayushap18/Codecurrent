
import { createRoot } from "react-dom/client";
import {
  Navigate,
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from "react-router";
import Frontpage from "./app/frontpage.tsx";
import "./styles/index.css";

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<Frontpage />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </>
  )
);

createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);
  
