# Google Sheet setup (one time)

1. sheets.google.com par nayi blank sheet banao, naam e.g. "Siddhi Leads".
2. Extensions > Apps Script kholo. Pura code delete karke Code.gs paste karo, Save.
3. Upar function me `setup` chuno > Run > permission Allow karo. 5 tabs ban jayenge.
4. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
5. Web app URL (end me /exec) copy karke website ke sheet-config.js me URL: '' ke andar paste karo.
6. Website upload karo aur ek test form bharo.

Code.gs badalne par: Deploy > Manage deployments > Edit > Version: New version > Deploy (URL same rahega).
