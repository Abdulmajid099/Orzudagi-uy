// done.json dagi postlarning holatini Buffer'dan o'qiydi -> tiktok/status.json
import fs from 'node:fs';
const KEY = process.env.BUFFER_API_KEY; if (!KEY) process.exit(0);
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` };
async function gql(query, variables = {}) {
  const r = await fetch('https://api.buffer.com', { method: 'POST', headers: H, body: JSON.stringify({ query, variables }) });
  return r.json();
}
const out = {};
const intro = await gql(`{ q: __type(name:"Query"){ fields { name args { name type { name kind ofType { name } } } } } p: __type(name:"Post"){ fields { name } } }`);
out._schema = { query: intro.data?.q?.fields?.map(f => f.name + '(' + f.args.map(a => a.name + ':' + (a.type.name || a.type.ofType?.name)).join(',') + ')'), post: intro.data?.p?.fields?.map(f => f.name) };
const ti = async n => (await gql(`{ t: __type(name:"${n}"){ inputFields { name type { name kind ofType { name kind ofType { name } } } } enumValues { name } } }`)).data?.t;
for (const n of ['PostInputMetaData','YoutubePostMetadataInput','TiktokPostMetadataInput','YoutubeMetadataInput','TikTokPostMetadataInput']) out._schema[n] = await ti(n);
const org = (await gql('{ account { organizations { id } } }')).data.account.organizations[0].id;
out._channels = (await gql('query($i: ChannelsInput!){ channels(input:$i){ id name service } }', { i: { organizationId: org } })).data?.channels;
const pf = new Set(out._schema.post || []);
const want = ['id','status','dueAt','sentAt','externalLink','error','text'].filter(f => pf.has(f));
const done = JSON.parse(fs.readFileSync('tiktok/done.json', 'utf8'));
for (const [k, v] of Object.entries(done)) {
  if (!v.post) continue;
  const r = await gql(`query($i: PostInput!) { post(input: $i) { ${want.map(f => f === 'error' ? 'error { message }' : f).join(' ')} } }`, { i: { id: v.post } });
  out[k] = r.data?.post || r.errors;
}
fs.writeFileSync('tiktok/status.json', JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 1).slice(0, 4000));
