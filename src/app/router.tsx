import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "./AppLayout";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { SuppliersPage } from "../features/suppliers/SuppliersPage";
import { StockPage } from "../features/stock/StockPage";
import { OrdersPage } from "../features/orders/OrdersPage";
import { OrderDetailPage } from "../features/orders/OrderDetailPage";
import { NewOrderLayout } from "../features/orders/NewOrderLayout";
import { NewOrderAreasPage } from "../features/orders/NewOrderAreasPage";
import { NewOrderAreaPage } from "../features/orders/NewOrderAreaPage";
import { NotificationsPage } from "../features/notifications/NotificationsPage";
import { MessagesPage } from "../features/messages/MessagesPage";
import { AuthLayout } from "./AuthLayout";
import { LoginPage } from "../features/auth/login/LoginPage";
import { RegisterPage } from "../features/users/register/RegisterPage";
import { UsersPage } from "../features/users/UsersPage";
import { ForgotPasswordPage } from "../features/auth/forgot-password/ForgotPasswordPage";
import { PasswordResetPage } from "../features/auth/password-reset/PasswordResetPage";
import { AccountPage } from "../features/account/AccountPage";
import { NotFoundPage } from "../features/not-found/NotFoundPage";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { RequireRole } from "../components/RequireRole";
import { MANAGER_ROLES, RECEIVER_ROLES, ROLE, USER_ADMIN_ROLES } from "../lib/roles";
import { DeliveryPage } from "../features/deliveries/DeliveryPage";
import { StorageAreasPage } from "../features/storage-areas/StorageAreasPage";
import { StorageAreaPage } from "../features/storage-areas/StorageAreaPage";
import { TakeLayout } from "../features/take/TakeLayout";
import { TakeAreasPage } from "../features/take/TakeAreasPage";
import { TakeAreaPage } from "../features/take/TakeAreaPage";

export const router = createBrowserRouter([
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: "/",
                element: <AppLayout />,
                children: [
                    { index: true, element: <DashboardPage /> },
                    { path: "dashboard", element: <Navigate to="/" /> },
                    {
                        element: <RequireRole roles={MANAGER_ROLES} />,
                        children: [
                            { path: "suppliers", element: <SuppliersPage /> },
                            { path: "stock", element: <StockPage /> },
                        ],
                    },
                    {
                        element: <RequireRole roles={USER_ADMIN_ROLES} />,
                        children: [{ path: "users", element: <UsersPage /> }],
                    },
                    {
                        element: <RequireRole roles={[ROLE.ADMIN]} />,
                        children: [{ path: "users/register", element: <RegisterPage /> }],
                    },
                    { path: "storage-areas", element: <StorageAreasPage /> },
                    { path: "storage-areas/:code", element: <StorageAreaPage /> },
                    {
                        path: "take",
                        element: <TakeLayout />,
                        children: [
                            { index: true, element: <TakeAreasPage /> },
                            { path: ":code", element: <TakeAreaPage /> },
                        ],
                    },
                    { path: "orders", element: <OrdersPage /> },
                    {
                        path: "orders/new",
                        element: <NewOrderLayout />,
                        children: [
                            { index: true, element: <NewOrderAreasPage /> },
                            { path: ":code", element: <NewOrderAreaPage /> },
                        ],
                    },
                    { path: "orders/:id", element: <OrderDetailPage /> },
                    {
                        element: <RequireRole roles={RECEIVER_ROLES} />,
                        children: [{ path: "orders/:id/delivery", element: <DeliveryPage /> }],
                    },
                    { path: "notifications", element: <NotificationsPage /> },
                    { path: "messages", element: <MessagesPage /> },
                    { path: "account", element: <AccountPage /> },
                ],
            },
        ],
    },
    {
        element: <AuthLayout />,
        children: [
            { path: "login", element: <LoginPage /> },
            { path: "forgot-password", element: <ForgotPasswordPage /> },
            { path: "password-reset", element: <PasswordResetPage /> },
        ],
    },
    {
        path: "*",
        element: <NotFoundPage />,
    },
]);
