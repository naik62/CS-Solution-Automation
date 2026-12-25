# Extract: Administering Avaya Infinity Outbound (source PDF pages)
**Pages:** 36
**Source:** Pages from Administering_Avaya_Infinity_Outbound.pdf

---

## PDF page 1

January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
44
•
•
•
•
•
•
From the Data page, you can do the following:
Import & Export: Managing the dataset and its report.
Callback Manager: Reassigning a callback record to another agent, changing the date 
of the callback, searching for the missing callback record, reassigning the callback 
record to another agent in bulk, and downloading the missing callback records.
Filters: Creating the filter and filter rules.
Scheduling: Scheduling the filter.
Internal DNC: Managing the internal Do Not Call Register.
Data Load History: Checking the manual or API Data Load History.
Figure 1: Data
Activating, deactivating, or hiding a dataset
About this task
You can have one or more datasets running on a single campaign at the same time. You can 
activate, deactivate, and hide the dataset from the Import & Export page.
Chapter 4: Data Management

## PDF page 2

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
45
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
Figure 2: Import and Export page
When a dataset is inactive, Outbound stops distributing the records from the data list, including 
Agent Callbacks.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
To activate a dataset, in the Available Datasets section, click 
  next to the dataset.
Outbound displays a confirmation message and changes the state of the dataset to 
Active in the Active column.
To deactivate a dataset, in the Available Datasets section, click 
  next to the dataset.
Outbound displays a confirmation message and changes the state of the dataset to 
Inactive in the Active column.
To hide a dataset, in the Available Datasets section, click  next to the dataset.

## PDF page 3

Import & Export field descriptions
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
46
•
•
•
•
Outbound displays a confirmation message and changes the state of the dataset to 
Hidden in the Active column.
Import & Export field descriptions
Search Criteria
All Campaigns Displays the list of the campaigns.
By default, the option is All Campaigns.
Dataset Name The dataset name.
All Status The following available options are:
All Status
Active
Inactive
Hidden
From Date The start date of the uploaded dataset.
To Date The end date of the uploaded dataset.
Go > Displays the available dataset based on the search criteria in the Available 
Datasets section.
Available Datasets
The Available Datasets section displays upto 200 recent records.
Dataset Name The dataset name.
Campaign The campaign name.
Active The status of the dataset.
Table continues
Name Description
Button Description
Name Description

## PDF page 4

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
47
•
•
•
•
•
•
•
•
•
•
•
•
•
1.
2.
3.
Date Loaded The date of the uploaded dataset.
Controls The following available options are:
Activate
Deactivate
Hide
The following available options are:
Rename Dataset: Renames the dataset.
Trash Dataset: Deletes the dataset. If you delete a dataset, your 
reporting for the deleted dataset gets lost.
Check Agent Callbacks: Displays a tally of the number remaining to 
callback.
Data Export: Displays the Export Data page to download the report.
Download all data: Downloads all data for the selected dataset or 
campaign.
Export Data Template: Displays the page to add or edit the template 
to customize the report parameters.
Get Upload Template: Downloads the import campaign template.
Mass Uploader: Displays the Upload Data dialog box to upload the 
campaign template.
Schedule Email: Displays the Export Templates page to set the 
report setting and to send the report to the specified email address.
Renaming a dataset from Import & Export
About this task
If you delete a dataset the reporting for the deleted dataset will be lost. Instead of deleting a 
dataset, you can hide it.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
Name Description
Tip: 
Instead of deleting the dataset, you must hide the dataset.

## PDF page 5

Deleting a dataset from Import & Export
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
48
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  › Rename Dataset.
In the Rename Dataset dialog box, in the text field, type the name of the dataset.
Click Save.
Deleting a dataset from Import & Export
About this task
If you delete a dataset, the reporting for the deleted dataset is lost. Instead of deleting a dataset, 
you can hide it.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.

## PDF page 6

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
49
f.
4.
5.
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  › Trash Dataset.
Outbound displays a confirmation message.
Click OK.
Checking agent callbacks from Import & Export
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  › Check Agent Callbacks.
Outbound displays a tally of the number remaining to callback.
Data Export
You can export a report for a dataset that has an associated outcome. The report includes the 
records that have at least one attempt.
Exporting a dataset with standard report
About this task
In the standard report, you can refine the results based on the specified criteria, such as 
outcome filter, agent filter, date range, selected dataset, all the dataset of a campaign, or

## PDF page 7

Exporting a dataset with standard report
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
50
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
a.
b.
7.
a.
b.
8.
•
•
9.
10.
customized templates for the report. The report lists the most recent outcome against the 
record.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Data Export.
On the Export Data page, in the Report Type section, click Standard Report.
(Optional) In the Export Filters section, do the following:
From the With Outcome list, select one or more outcomes to assign the outcome 
filter.
From the By Agent list, select one or more agents to assign the agent filter.
In the Between Dates section, do the following:
In the From field, click a start date.
In the To field, click an end date.
In the Export Type section, click one of the following:
Selected Dataset
All Campaign Datasets
(Optional) From the Template list, select a template.
You can click 
  to edit an existing template or to add a new template to customize the 
report parameters.
To create an export data template, see Creating an export data template  on page 55.
Click Export.

## PDF page 8

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
51
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
a.
b.
7.
Outbound downloads the Data Export <From Date - To Date>.csv file to your 
computer.
For example, Data Export 2026-04-28 - 2026-04-29.csv
Exporting a dataset with all attempts report
About this task
The All Attempts report lists all attempts against the record. You can specify a date range to 
generate the report for that period.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Data Export.
On the Export Data page, in the Report Type section, click All Attempts Report.
In the Between Dates section, do the following:
In the From field, click a start date.
In the To field, click an end date.
Click Export.
Outbound downloads the All Attempts Report <From Date - To Date>.csv 
file to your computer.
For example, All Attempts Report 2026-04-28 - 2026-04-29.csv

## PDF page 9

Export Data field descriptions
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
52
•
•
•
•
•
•
•
•
Export Data field descriptions
Report Type The following are the report types:
Standard Report: You can refine the results based on the specified 
criteria, such as outcome filter, agent filter, date range, selected 
dataset, all the datasets of a campaign, or customized templates for 
the report. The report lists the most recent outcome against the record.
All Attempts Report: The all attempt report lists all attempts against 
the record. You can specify a date range to generate the report for that 
period.
Export Filters To filter a report, the following options are available:
With Outcome: Select one or more outcomes from the list. For 
example, you can group all the unsuccessful outcomes to analyze.
By Agent: Select one or more agents from the list. You can combine 
this with the Outcome filter or use it separately.
Between Dates From: The start date.
To: The end date.
Export Type The following are the options:
Selected Dataset: Outbound generates the report with the selected 
dataset.
All Campaign Datasets: Outbound generates the report with every 
dataset of the campaign.
This report can be extensive, so you can use the data parameters or 
filters to narrow down the report according to your requirements.
Template The template to customize the report output.
The default report displays the information that the agent collected from the 
call, such as Time, Outcome, and Agent. It also includes the information 
uploaded against the customer's record.
You can use the template to customize the report with the parameters you 
require in the report.
Table continues
Name Description

## PDF page 10

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
53
Edit Templates: Outbound displays the page to edit an existing template or 
to add a new template to customize the report parameters.
To create an export data template, see Creating an export data template  on 
page 55.
Export Outbound downloads the report in the .csv format to your computer.
Edit Templates Displays the page to edit an 
existing template or to add a new 
template to customize the report 
parameters.
Report header parameters
AgentName The agent who handled the conversation.
When using a Predictive Dialer and where the call Outcome result is No 
Contact, the field can be blank as the Dialer has provided the outcome.
callid For the selected dataset, the Call Id is a unique identifier. The Dialer has 
been attributed to the call.
For downloading all data, the callid field is blank.
Where the field is Assigned =1, it means the agent has the record open and 
the call allocated to them.
If it is out of hours, then the agent has exited the record without providing an 
outcome. In such instances, use Recycle Assigned Records to release the 
call from the agent.
OutcomeName The outcome associated with the record. This can be set by the agent or the 
dialer.
Table continues
Name Description
Button Description
Icon Name Description
Report Header Description

## PDF page 11

Report header parameters
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
54
CallBackDateTime When an Agent Callback is the call result, Outbound displays the callback 
date and time.
InitiativeName The campaign name.
DataSetName The name of the dataset.
Id The record ID.
cs_90_original_id The original record ID.
OutcomeId Each outcome in each campaign has a unique ID. Outbound displays the ID 
of the outcome. If you want an API as an outcome, use the Outcome ID to 
allocate the record with an outcome.
OutcomeUpdateDateTime The date and time the agent assigned the outcome to the record. This is the 
completion of the call.
Assigned This field can be blank.
Where the field is Assigned =1, it means the agent has the record open and 
the call allocated to them.
If it is out of hours, then the agent exited the record without providing an 
outcome. In such instances, use Recycle Assigned Records to release the 
call from the agent.
Attempts The first call attempt starts at 0. The count for the number of times the agent 
attempted the record of the customer.
CLI The Call Line Identification (CLI).
Name
The name of the customer.
PhoneNumber The phone number of the customer.
Email The email address of the customer.
Table continues
Report Header Description
Note: 
Outbound displays the Name, PhoneNumber, Email, MobilePhone, 
Priority, and TimeZone fields based on the field configuration on the 
Field Manager page.

## PDF page 12

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
55
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
MobilePhone The mobile number of the customer.
Priority The assigned priority.
TimeZone The time zone.
Age The age of the customer.
Export Data Template
You can use the export data template to customize the reporting parameters for the data export 
report. You can use this to generate a report on specific aspects of the data.
While exporting the standard reporting type, you can select the created template to generate the 
report with the customized report parameters.
Creating an export data template
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Export Data 
Template.
Click Add+.
Report Header Description

## PDF page 13

Editing an export data template
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
56
6.
7.
8.
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
7.
In the Add/Edit Template dialog box, in the Template Name field, type a template name.
From the Available Columns list, select one or more parameters and click 
 .
Outbound adds the selected parameters in Enabled Columns to include in the data 
export report template.
Click Save.
Outbound displays the added template on the Export Data Template page.
Editing an export data template
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Export Data 
Template.
In the Controls column, click 
  next to the template.
In the Add/Edit Template dialog box, edit the required parameters.
Click Save.
Add/Edit Template field descriptions
Template Name The name of the export data template.
Table continues
Name Description

## PDF page 14

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
57
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
Available Columns The available parameters for the report.
Enabled Columns The selected parameters to add to the generated report.
Deleting an export data template
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Export Data 
Template.
In the Controls column, click  next to the template.
Outbound displays the following confirmation message:
Click YES.
Outbound deletes the template.
Name Description
Are you sure you want to remove this template?

## PDF page 15

Downloading all data
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
58
1.
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
•
•
1.
Downloading all data
About this task
You can download all data for the selected dataset or campaign. This data is a snapshot of the 
current database table. The report includes records that are not dialed or attempted. The report 
includes all the records that have an associated outcome or do not have an associated 
outcome.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Download all 
data.
In the Download All Data dialog box, do one of the following:
Click Dataset Only to download all data for the selected dataset.
Click All Campaign Data to download all data for the campaign.
Outbound downloads the Data Download - Initiative.csv file to your computer.
Related links
Report header parameters  on page 53
Downloading the campaign dataset worksheet
Procedure
On the Admin Dashboard page, click Outbound Campaigns.

## PDF page 16

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
59
2.
3.
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
1.
2.
3.
a.
b.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Get Upload 
Template.
Outbound downloads the Import_Template_Initiative.csv file on your local 
computer.
Next steps
Fill the campaign data worksheet with the customer details, such as Name, Phone Number, 
Email, and Mobile.
Uploading the campaign dataset worksheet in bulk
Before you begin
Download the campaign data file and fill in the details.
For information about downloading the import campaign dataset file, see Downloading the 
campaign dataset worksheet.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.

## PDF page 17

Schedule Email
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
60
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
1.
2.
3.
a.
b.
c.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Mass 
Uploader.
In the Upload Data dialog box, click Choose File to locate and select the campaign data 
worksheet from your computer.
Click Upload.
Outbound uploads the file and displays the following message:
Schedule Email
You can configure email addresses to schedule the delivery of the data export report to send to 
the specified recipients. You can generate the report for the previous day, last week, or last 
month.
Outbound sends the scheduled report based on the time zone settings specified on the 
Setup › Campaign page in the Time Zone tab.
Scheduling data export report for standard report
About this task
The standard report contains a single line entry for the record with the latest specified outcome.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
Mass uploading was successful.

## PDF page 18

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
61
•
•
•
•
d.
e.
f.
4.
5.
6.
a.
b.
7.
•
•
•
8.
•
•
9.
10.
11.
1.
2.
3.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Schedule 
Email.
On the Export Templates page, in the Report Type section, click Standard Report.
(Optional) In the Export Filters section, do the following:
From the With Outcome list, select one or more outcomes to assign the outcome 
filter.
From the By Agent list, select one or more agents to assign the agent filter.
From the Duration list, click one of the following:
Yesterday
Last Week
Last Month
In the Export Type section, click one of the following:
Selected Dataset
All Initiative Datasets
(Optional) From the Export Template list, select a template.
In the Email field, type the email address of the recipients.
You can separate the entry of the email recipients with a comma.
Click Submit.
Outbound displays the scheduled report entry in the Schedule List section.
Scheduling data export report for all attempts report
About this task
The all attempts report contains multiple line entries for each record. Outbound provides each 
attempt as a separate line entry with the specified outcome.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:

## PDF page 19

Deleting a scheduled data export report
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
62
a.
b.
c.
•
•
•
•
d.
e.
f.
4.
5.
6.
•
•
•
7.
8.
1.
2.
3.
a.
b.
c.
•
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Schedule 
Email.
On the Export Templates page, in the Report Type section, click All Attempts Report.
From the Duration list, click one of the following:
Yesterday
Last Week
Last Month
In the Email field, type the email address of the recipients.
You can separate the entry of the email recipients with a comma.
Click Submit.
Outbound displays the scheduled report entry in the Schedule List section.
Deleting a scheduled data export report
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Import & Export.
To search for the campaign and its dataset, in the Search Criteria section, do the 
following:
From the All Campaign list, select All Campaign or a specific campaign name or 
type the name of a specific campaign in the Search box to find the specific 
campaign.
In the Dataset Name field, type the name of the dataset.
From the All Status list, select the required status.
The following are the available options:
All Status

## PDF page 20

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
63
•
•
•
d.
e.
f.
4.
5.
6.
•
•
•
•
•
•
•
Active
Inactive
Hidden
In the From Date field, click the start date of the uploaded dataset.
In the To Date field, click the end date of the uploaded dataset.
Click GO >.
Outbound displays the available dataset based on the search criteria in the Available 
Datasets section.
In the Available Datasets section, click 
  next to the dataset and click Schedule 
Email.
On the Export Templates page, in the Schedule List section, click  next to the 
scheduled data export report entry.
Outbound displays a confirmation message.
Click OK.
Export Template field descriptions
Report Type The following are the report types:
Standard Report: The standard report contains a single-line entry for 
the record with the latest outcome provided.
All Attempts Report: The all attempts report contains multiple line 
entries for each record. Outbound provides each attempt as a 
separate line entry with the outcome.
Export Filters To filter the report, the following are the options:
With Outcome: Select one or more outcomes from the list. To 
include all the outcomes, leave the field blank.
By Agent: Select one or more agents from the list. To include all the 
agents, leave the field blank.
Duration The frequency of receiving the reports.
The following are the options:
Yesterday
Last Week
Last Month
Table continues
Name Description

## PDF page 21

Callback Manager
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
64
•
•
Export Type The following are the options:
Selected Dataset: Outbound generates the report for the selected 
dataset.
All Initiative Datasets: Outbound generates the report with every 
dataset of the campaign. It includes previous, present, and all future 
datasets for the campaign. Based on the duration, Outbound 
generates the report.
Template The template to customize the report with the parameters you require in the 
report.
To create an export data template, see Creating an export data template  on 
page 55.
Email The email address of the recipients.
You can separate the entry of the email recipients with a comma.
Submit Outbound displays the scheduled report entry in the Schedule List section.
Edit Templates Displays the page to edit an 
existing template or to add a new 
template to customize the report 
parameters.
Callback Manager
You can use the Callback Manager page to reassign all outstanding callbacks or change the 
date of the callbacks in bulk.
Name Description
Button Description
Icon Name Description

## PDF page 22

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
65
1.
2.
3.
4.
5.
6.
7.
1.
2.
3.
4.
5.
6.
7.
Figure 3: Callback Manager
Reassigning the callback of an existing agent to a new agent
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Callback Manager.
From the Select User list, select the existing agent name.
From the Select Campaign list, select All or a specific campaign name.
From the Assign to User list, select a new agent name to reassign the callback.
Click Assign to User.
Outbound displays the following confirmation message:
Click OK.
Changing the callback date
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Callback Manager.
From the Select User list, select the existing agent name.
From the Select Campaign list, select All or a specific campaign name.
In the Change Callback Dates field, click a new callback date from the calendar.
If you set the callback date as the current day, Outbound immediately directs these 
records to the agent.
Click Change Callback Dates.
Outbound displays the following confirmation message:
Click OK.
Are you sure you would like to re-assign these callbacks? 
Are you sure you would like to change the date on these callbacks?

## PDF page 23

Callback Manager field descriptions
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
66
Callback Manager field descriptions
Callback Manager
Select User The existing agent name.
Select Campaign The campaign name.
Assign to User The new name of the agent to assign the callback.
Change Callback Dates The new date to callback.
Assign to User Reassigns the callback to the new agent.
Change Callback Dates Changes the callback date.
Missing Callback Finder
Select User The name of the agent.
Select Campaign The campaign name.
Select Outcome The outcome details.
Search Callback Displays the missing callback records in the Missing Callback section.
Bulk Set Callbacks Displays the Bulk Set page to set the date and time for the callback.
Export to Excel Downloads the missing callback record worksheet on your computer.
Name Description
Button Description
Name Description
Button Description

## PDF page 24

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
67
1.
2.
3.
4.
5.
6.
1.
2.
3.
Missing Callback
Id The callback ID.
OutcomeUpdateDateTime The date and time of the outcome.
AgentName The name of the agent.
OutcomeName The outcome name.
OutcomeId The outcome ID.
Searching the missing callback records
About this task
Missing callbacks are the calls that agents miss to take up repeatedly. These calls are not 
completed and do not have an assigned outcome. You can search the missing callback records.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Callback Manager.
From the Select User list, select the existing agent name.
From the Select Campaign list, select All or a specific campaign name.
From the Select Outcome list, select an outcome.
Click Search Callback.
Outbound displays the missing callback records in the Missing Callbacks section.
Downloading the missing callback records
Before you begin
Search the missing callback records.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Callback Manager.
In the Missing Callbacks section, click Export to Excel.
Outbound downloads the missing callback records in a worksheet on your computer.
Reassigning the missing callback records to an agent in bulk
Before you begin
Search the missing callback records.
Name Description

## PDF page 25

Filters
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
68
1.
2.
3.
4.
5.
6.
1.
2.
3.
4.
5.
6.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Callback Manager.
In the Missing Callbacks section, select the record ID and click Bulk Set Callbacks.
In the Bulk Set Callbacks dialog box, in the Date/Time field, click the date and time for 
the callback.
In the Assign to User field, click the agent name.
Click Confirm.
Filters
You can use filters to manage your uploaded datasets and control what data is periodically 
released to agents.
Figure 4: Filters page
Adding a filter
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, click Add+.
In the Add Data Filter dialog box, in the New Filter Name field, type a filter name.
From the Campaign list, click a campaign name.
Click Add +.
Outbound displays the added filter on the Data Filters page.
Data Filters field descriptions
Filter ID The filter ID.
Campaign Name The campaign name.
Table continues
Name Description

## PDF page 26

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
69
•
•
•
1.
2.
3.
4.
5.
6.
1.
2.
3.
4.
Filter Name The name of the filter.
Active Indicates the active or inactive state of the filter.
Controls The following are the options:
: Displays the Edit Filter Rules - <Name of the Filter> page to add 
or edit the filter rules.
: Displays the Clone Filter dialog box to create a new filter from an 
existing filter.
: Deletes the filter.
Add + Displays the Add Data Filter dialog box to create a new filter.
Copying a filter
About this task
You can create a new filter from an existing filter.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, in the Controls column, click 
 .
In the Clone Filter dialog box, in the New Filter Name field, type a new filter name.
From the Campaign list, click a campaign name.
Click Copy.
Outbound displays the newly added filter on the Data Filters page.
Activating or deactivating a filter
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
To activate the filter, on the Data Filters page, in the Active column, select the 
checkbox.
To deactivate the filter, on the Data Filters page, in the Active column, clear the 
checkbox.
Name Description
Button Description

## PDF page 27

Deleting a filter
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
70
1.
2.
3.
4.
1.
2.
3.
4.
•
•
•
•
•
•
•
•
•
5.
•
Deleting a filter
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, in the Controls column, click .
Outbound displays the following confirmation message:
Click OK.
Adding the filter rules
About this task
You can add one or more filtering rules to a filter.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, in the Controls column, click 
 .
On the Edit Filter Rules - <Name of the Filter> page, from the first list, select the 
required option to segment the data.
The following are the options:
OUTCOME: When you select this option, Outbound displays the list of outcomes 
in the third list.
ATTEMPTS: When you select this option, Outbound changes the third field in the 
text box to type the number of attempts.
DATASET: When you select this option, Outbound displays ALL INITIATIVE in 
the third list.
OUTCOMEUPDATEDATETIME: When you select this option, Outbound 
changes the third field in the text box to type the outcome date and time.
Outbound displays the following options based on the fields configured on the Field 
Manager page. When you select one of the following options, Outbound changes the 
third field in the text box field to type the required details.
Name
PhoneNumber
Email
Priority
TimeZone
From the operator list, select the required operator to analyze the data.
The following are the options:
Equal To: Dial the records where the filter field exactly matches the entered 
value.
Are you sure you would like to send this Campaign Filter to the trash?

## PDF page 28

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
71
•
•
•
•
•
•
•
6.
7.
8.
•
•
9.
1.
2.
3.
4.
5.
6.
7.
Not Equal To: Dial the records where the filter field does not match the entered 
value.
Contains: You can select multiple values for a filter. For example, there are 
multiple versions of the same value such as 'WA' and 'Western Australia'. You 
can filter in or out both of these values.
Does Not Contain: You can filter out multiple values.
Like: Rather than finding exact matches of data, the 'Like' operator searches for 
text within the data but not necessarily all of it. This option is useful if you have a 
lot of similar data. For example, if you set a filter on a field searching for the 
value of 'Sales', then it would match all fields containing that text, such as 'Sales 
Lead', 'Sales Opportunity', 'Repeat Sales', and so on.
Is Not Like: The reverse of Like.
Greater or Equal to: Use this option for number type fields containing a 
numerical value such as the age of the person or a sale value. Use this to filter in 
values greater than your specified amount.
Lesser or Equal to: The reverse of Greater or Equal to.
In the third field, enter the value to filter in or filter out of your dataset based on the 
selected filter field.
Click Add +.
Outbound displays the added filter rule in the lower pane of the Edit Filter Rules page 
and also displays the fourth field to select the operator to create additional filter rules 
with OR and AND conditions.
In the fourth list, select the required operator to add additional filtering rules.
The following are the options:
OR: Filters alternatively to the existing parameters.
AND: Filters in addition to the existing parameters.
To test the added filter, click Test Filter.
Outbound displays the Test Target Filters window with the filter result.
Editing the filter rules
Before you begin
Add the filter rules. For more information, see Adding the filter rules.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, in the Controls column, click 
 .
On the Edit Filter Rules - <Name of the Filter> page, in the Controls column, click 
next to the filter.
Enter the required parameters.
Click Save.
To test the edited filter, click Test Filter.
Outbound displays the Test Target Filters window with the filter result.

## PDF page 29

Deleting a filter rule
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
72
1.
2.
3.
4.
5.
•
•
•
1.
2.
3.
4.
5.
6.
7.
8.
9.
Deleting a filter rule
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Filters.
On the Data Filters page, in the Controls column, click 
 .
On the Edit Filter Rules - <Name of the Filter> page, in the Controls column, click 
next to the filter rule.
Outbound displays the following confirmation message:
Click OK.
Schedule Filters
You can schedule a filter to apply the filter rule at a scheduled time of the day.
The following are the scheduled filter rules:
Apply one filter to a Campaign at a time.
Apply many filter rules to one filter.
Schedule the next filter after the first filter schedule is over. Do not overlap the filter 
schedule.
Figure 5: Scheduling page
Adding a filter schedule
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Scheduling.
On the Scheduling page, click Add+.
In the Add Data Filter dialog box, in the Time Filter Name field, type a name of the filter 
schedule.
From the Campaign list, click a campaign name.
From the Filters list, click a filter name.
In the Start Time field, click the start time value in hours, minutes and seconds.
In the End Time field, click the end time value in hours, minutes and seconds.
Click Save.
Are you sure you would like to send this Campaign Filter to the trash?

## PDF page 30

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
73
•
•
1.
2.
3.
4.
5.
Outbound displays the added filter schedule on the Scheduling page.
Scheduling field descriptions
Filter ID The filter ID.
Campaign Name The campaign name.
Filter Name The name of the filter.
Time Filter Name The name of the filter schedule.
StartHr The start hour of the filter schedule.
StartMin The start minutes of the filter schedule.
StartSec The start seconds of the filter schedule.
EndHr The end hour of the filter schedule.
EndMin The end minutes of the filter schedule.
EndSec The end seconds of the filter schedule.
Controls The following are the options:
: Displays the Edit Filter Rules page to edit the filter schedule 
details.
: Deletes the scheduled filter.
Add + Displays the Add Data Filter dialog box to add a new filter schedule.
Editing the filter schedule
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Scheduling.
On the Scheduling page, in the Controls column, click 
 .
On the Edit Filter Rules page, enter the required parameters.
Click Save.
Name Description
Button Description

## PDF page 31

Deleting a filter schedule
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
74
1.
2.
3.
4.
•
•
•
•
•
•
Deleting a filter schedule
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Scheduling.
On the Scheduling page, in the Controls column, click .
Outbound displays the following confirmation message:
Click OK.
Internal DNC (Do Not Call)
You can use the Internal DNC feature to stop the dialer from calling phone numbers registered 
in the DNC Register. The dialer scans the DNC Register before dialing any phone number. You 
can do the following:
Download the DNC template.
Upload an updated DNC list.
Add a specific phone number to the DNC Register.
Export all DNC phone numbers into a CSV file.
Search the DNC Register for a listed phone number.
Reset the DNC list and display all DNC records.
Figure 6: Internal DNC page
Internal DNC field descriptions
Upload Data Now Click Choose File to select and upload the updated DNC template 
worksheet from your computer.
Table continues
Are you sure you would like to send this Campaign Time Filter to the trash?
Name Description

## PDF page 32

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
75
•
•
Search DNC Register Searches for a specific phone number in the DNC list.
Upload Uploads the worksheet selected in the Upload Data Now field.
Download DNC Template Downloads the DNC Register template to the Downloads folder on your 
computer.
Add + Adds a specific phone number to the DNC Register.
Export all Exports all DNC phone numbers into a CSV file in the Downloads folder on 
your computer.
Search Searches for the phone number specified in the Search DNC Register field.
Display all DNC Records Resets and displays all updated DNC records.
Phone Numbers
Phone Number The phone number.
Campaign Name The campaign name.
Date Loaded The date of the uploaded record.
Controls The following are the options:
Click 
  within any record to edit the DNC details.
Click  within any record to delete it.
Add to DNC Register
Campaign Name Displays a list of all available campaign names.
Table continues
Name Description
Button Description
Name Description
Name Description

## PDF page 33

Downloading the DNC template
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
76
1.
2.
3.
1.
2.
3.
4.
1.
2.
3.
Phone Number Type a phone number to add to the DNC Register.
Downloading the DNC template
About this task
You can download and use the DNC template to specify campaign IDs and the corresponding 
phone numbers that must not be dialed. After entering the details, upload the worksheet to 
exclude these phone numbers from the active campaign.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
Click Download DNC Template.
Outbound downloads the template in .csv format on your local computer.
Uploading the DNC data worksheet
About this task
After you enter the campaign IDs and the corresponding phone numbers in the downloaded 
DNC template, upload the worksheet to exclude these phone numbers from the active 
campaign.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
In the Upload Data Now field, click Choose File to locate and select the DNC data 
worksheet from your computer.
Click Upload.
Outbound uploads the file and displays the following message:
You can view the uploaded records in the lower pane on the page.
Adding a phone number to the DNC Register
About this task
You can add a single phone number corresponding to a campaign to the DNC list in the Add/ 
Edit Internal DNC Register window.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
Under Add to DNC Register, click Add +.
Name Description
Success! Your file has been uploaded.

## PDF page 34

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
77
4.
5.
6.
1.
2.
3.
1.
2.
3.
1.
2.
3.
The Add/Edit Internal DNC Register window displays.
From the Campaign Name list, select a campaign.
In the Phone Number field, type the phone number to add to the DNC list.
Click Save.
Outbound displays the phone number corresponding to the campaign name in the list 
displayed on the lower pane.
Exporting all DNC numbers
About this task
You can download a CSV file to your computer containing all the phone numbers added as 
DNC across all campaigns.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
Click Export all.
Searching the DNC register
About this task
You can search for a specific phone number entry from the list of the available DNC phone 
numbers in the register.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
In the Search field, type the phone number.
Outbound displays the phone number entry in the lower pane.
Displaying all DNC records
About this task
You can use the Display All DNC Records feature after any update to reset the DNC register 
and display the updated DNC records.
Procedure
On the Admin Dashboard page, click Outbound Campaigns.
In the navigation pane, click Data › Internal DNC.
Click Display All DNC Records.
Outbound resets the DNC register and displays the updated DNC records.
Data Load History
You can use the Data Load History feature to view when a dataset was uploaded, either 
manually or through an API.

## PDF page 35

Data Load History field descriptions
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
78
Figure 7: Data Load History page
Data Load History field descriptions
Search Criteria
Campaign Displays a list of all campaigns.
By default, the option is All Campaigns.
From Date The start date of the uploaded dataset.
To Date The end date of the uploaded dataset.
Dataset Date Searches for manually uploaded datasets.
API Date Searches for datasets uploaded through an API.
Data Load Activities
Campaign ID The campaign ID.
Campaign Name The campaign name.
Data Set ID The dataset ID.
Data Set Name The dataset name.
Table continues
Name Description
Button Description
Name Description

## PDF page 36

Data Management
January 2027 Administering Avaya Infinity™ Outbound
Comments on this document?
79
Manually Loaded The number of datasets manually uploaded for a campaign.
API Loaded The number of datasets uploaded through an API.
Total Loaded The total number of datasets uploaded.
Name Description
