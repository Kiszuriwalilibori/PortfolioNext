import { DesktopSidebarWrapper } from "@/components";
import DesktopSidebar from "@/components/sidebar/desktopSidebar/Sidebar.Desktop";
import MobileSidebar from "@/components/sidebar/mobileSidebar";

export default function Layout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            <DesktopSidebarWrapper mobileSidebar={<MobileSidebar />} desktopSidebar={<DesktopSidebar />} />
            <main id="main-content" tabIndex={-1}>
                {children}
            </main>
        </>
    );
}
