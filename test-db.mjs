async function test() {
    try {
        const project = "studio-6793241263-55bc3";
        const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/users`);
        const data = await res.json();
        const workers = data.documents?.filter(d =>
            d.fields?.primaryRole?.stringValue === 'worker'
        ) || [];
        console.log("Workers count:", workers.length);

        const res2 = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/reports`);
        const data2 = await res2.json();
        const reports = data2.documents?.filter(d =>
            d.fields?.status?.stringValue === 'Reported'
        ) || [];
        console.log("Reported count:", reports.length);
    } catch (e) {
        console.error(e);
    }
}
test();
