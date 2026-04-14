const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://npuiotsbxpjuurrduhjg.supabase.co', 'sb_publishable_kDpuK9ntTqoh8sp2qoz5XQ_GVdK5bSy');

async function checkData() {
  const { data, error } = await supabase.from('catalog_works').select('*');
  console.log("Error?", error);
  console.log("Works found:", data ? data.length : 0);
  console.log("First item:", data && data.length > 0 ? data[0].title : 'none');
}

checkData();
