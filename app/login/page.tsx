import { signInWithMicrosoft } from "./actions";
export default async function LoginPage({searchParams}:{searchParams:{error?:string}}) {
 return <main className="signin"><section className="signinbox"><div className="logo">NEXUS <span>WORKSPACE</span></div><h1>Sign in</h1><p className="muted">Use your organization’s Microsoft account.</p><form action={signInWithMicrosoft}><button className="primary" type="submit">Continue with Microsoft</button></form>{searchParams.error && <p className="error">Sign-in could not be started. Check Supabase Azure provider settings.</p>}</section></main>;
}
