import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req){
        
        if(req.nextUrl.pathname.startsWith('/admin') && req.nextauth.token?.role!=="ADMIN")
        return NextResponse.rewrite(new URL("/login?message=You are not authorized to access this page", req.url))

        // Only an admin may add or change projects, or upload files.
        if(req.nextUrl.pathname.startsWith('/api') && !["GET", "HEAD"].includes(req.method) && req.nextauth.token?.role!=="ADMIN")
        return NextResponse.json({ error: "Not authorized" }, { status: 403 })
        
    },
    {
        callbacks:{
            // API calls get a 403 above instead of a redirect to the login page.
            authorized:({token, req})=> !!token || req.nextUrl.pathname.startsWith('/api'),
        }
    }
)


export const config = { 
    matcher: ["/admin/:path*", "/api/project", "/api/upload"]
 }