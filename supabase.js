import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://buzdzvsjxowajpduvuaj.supabase.co";
const supabaseKey = "sb_publishable_GgZWDfDcblYyK_h_1xcx_w_K68VH0L4";

export const supabase = createClient(supabaseUrl, supabaseKey);
