import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const reply = (text, status = 200) => new Response(text, { status, headers: cors });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return reply("ok");
    const key = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const db = createClient(Deno.env.get("SUPABASE_URL"), key);
        const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
          const { data: { user } } = await db.auth.getUser(token);
            if (!user) return reply("no user", 401);
              const { id, group } = await req.json();
                const { data: m } = await db.from(group ? "group_messages" : "messages").select("*").eq("id", id).eq("sender", user.id).single();
                  if (!m || Date.now() - Date.parse(m.created_at) > 60000) return reply("no message", 404);
                    const { data: p } = await db.from("profiles").select("*").eq("id", user.id).single();
                      let to = [m.receiver], g = null;
                        if (group) {
                            g = (await db.from("groups").select("name").eq("id", m.group_id).single()).data;
                                const { data: ms } = await db.from("group_members").select("user_id").eq("group_id", m.group_id).neq("user_id", user.id);
                                    to = (ms || []).map((x) => x.user_id);
                                      }
                                        const { data: muted } = await db.from("mutes").select("user_id").eq("chat", group ? "g:" + m.group_id : "c:" + user.id).in("user_id", to);
  to = to.filter((x) => !(muted || []).some((y) => y.user_id === x));
  const { data: subs, error } = await db.from("push_subs").select("*").in("user_id", to);
                                          console.log("NATIJA telefonho:", subs?.length, error?.message || "");
                                            webpush.setVapidDetails("https://muflihun3031.github.io", Deno.env.get("VAPID_PUBLIC"), Deno.env.get("VAPID_PRIVATE"));
                                              const who = p.name || "@" + p.username;
                                                const note = JSON.stringify(group ? { title: g?.name || "Гурӯҳ", body: (who + ": " + m.body).slice(0, 200), tag: "g" + m.group_id } : { title: who, body: m.body.slice(0, 200), tag: user.id });
                                                  await Promise.all((subs || []).map((s) => webpush.sendNotification(s.sub, note, { urgency: "high" })
                                                      .then((r) => console.log("NATIJA raft:", r.statusCode))
                                                          .catch((e) => console.log("NATIJA xato:", e.statusCode, e.body || e.message))));
                                                            return reply("ok");
                                                            });
