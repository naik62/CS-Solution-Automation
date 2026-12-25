# Extract (normalized): Administering Avaya Infinity Outbound
**Pages:** 164
**Source:** administeringavayainfinityoutbound-20260918_153002.pdf


## PDF page 1

A DMINISTERING A VAYA I NFINITY ™ O UTBOUND Issue 1 April 2026

## PDF page 2

©2026 Avaya LLC All Rights Reserved. Notice While reasonable efforts have been made to ensure that the information in this document is complete and accurate at the time of printing, Avaya assumes no liability for any errors. Avaya reserves the right to make changes and corrections to the information in this document without the obligation to notify any person or organization of such changes. Documentation disclaimer Documentation means information published in varying media which may include product information, subscription or service descriptions, operating instructions and performance specifications that are generally made available to users of products. Documentation does not include marketing materials. Avaya shall not be responsible for any modifications, additions, or deletions to the original published version of Documentation unless such modifications, additions, or deletions were performed by or on the express behalf of Avaya. End user agrees to indemnify and hold harmless Avaya, Avaya's agents, servants and employees against all claims, lawsuits, demands and judgments arising out of, or in connection with, subsequent modifications, additions or deletions to this documentation, to the extent made by End user. Link disclaimer Avaya is not responsible for the contents or reliability of any linked websites referenced within this site or Documentation provided by Avaya. Avaya is not responsible for the accuracy of any information, statement or content provided on these sites and does not necessarily endorse the products, services, or information described or offered within them. Avaya does not guarantee that these links will work all the time and has no control over the availability of the linked pages. Warranty Avaya provides a limited warranty on Avaya hardware and software. Please refer to your agreement with Avaya to establish the terms of the limited warranty. In addition, Avaya’s standard warranty language as well as information regarding support for this product while under warranty is available to Avaya customers and other parties through the Avaya Support website: https://support.avaya.com/helpcenter/getGenericDetails?detailId=C20091120112456651010 under the link Warranty & Product Lifecycle or such successor site as designated by Avaya. Please note that if the product(s) was purchased from an authorized Avaya channel partner outside of the United States and Canada, the warranty is provided by said Avaya Channel Partner and not by Avaya. Hosted Service means an Avaya hosted service subscription that You acquire from either Avaya or an authorized Avaya Channel Partner (as applicable) and which is described further in Hosted SAS or other service description documentation regarding the applicable hosted service. If You purchase a Hosted Service subscription, the foregoing limited warranty may not apply but You may be entitled to support services in connection with the Hosted Service as described further in your service description documents for the applicable Hosted Service. Contact Avaya or Avaya Channel Partner (as applicable) for more information. Hosted Service THE FOLLOWING APPLIES ONLY IF YOU PURCHASE AN AVAYA HOSTED SERVICE SUBSCRIPTION FROM AVAYA OR AN AVAYA CHANNEL PARTNER (AS APPLICABLE), THE Administering Avaya Infinity™ Outbound 2

## PDF page 3

TERMS OF USE FOR HOSTED SERVICES ARE AVAILABLE ON THE AVAYA WEBSITE, HTTPS://SUPPORT.AVAYA.COM/LICENSEINFO UNDER THE LINK Avaya Terms of Use for Hosted Services OR SUCH SUCCESSOR SITE AS DESIGNATED BY AVAYA, AND ARE APPLICABLE TO ANYONE WHO ACCESSES OR USES THE HOSTED SERVICE. BY ACCESSING OR USING THE HOSTED SERVICE, OR AUTHORIZING OTHERS TO DO SO, YOU, ON BEHALF OF YOURSELF AND THE ENTITY FOR WHOM YOU ARE DOING SO (HEREINAFTER REFERRED TO INTERCHANGEABLY AS YOU AND END USER), AGREE TO THE TERMS OF USE. IF YOU ARE ACCEPTING THE TERMS OF USE ON BEHALF A COMPANY OR OTHER LEGAL ENTITY, YOU REPRESENT THAT YOU HAVE THE AUTHORITY TO BIND SUCH ENTITY TO THESE TERMS OF USE. IF YOU DO NOT HAVE SUCH AUTHORITY, OR IF YOU DO NOT WISH TO ACCEPT THESE TERMS OF USE, YOU MUST NOT ACCESS OR USE THE HOSTED SERVICE OR AUTHORIZE ANYONE TO ACCESS OR USE THE HOSTED SERVICE. Licenses The Global Software License Terms (“Software License Terms”) are available on the following website https://www.avaya.com/en/legal-license-terms/ or any successor site as designated by Avaya. These Software License Terms are applicable to anyone who installs, downloads, and/or uses Software and/or Documentation. By installing, downloading or using the Software, or authorizing others to do so, the end user agrees that the Software License Terms create a binding contract between them and Avaya. In case the end user is accepting these Software License Terms on behalf of a company or other legal entity, the end user represents that it has the authority to bind such entity to these Software License Terms. Copyright Except where expressly stated otherwise, no use should be made of materials on this site, the Documentation, Software, Hosted Service, or hardware provided by Avaya. All content on this site, the documentation, Hosted Service, and the product provided by Avaya including the selection, arrangement and design of the content is owned either by Avaya or its licensors and is protected by copyright and other intellectual property laws including the sui generis rights relating to the protection of databases. You may not modify, copy, reproduce, republish, upload, post, transmit or distribute in any way any content, in whole or in part, including any code and software unless expressly authorized by Avaya. Unauthorized reproduction, transmission, dissemination, storage, or use without the express written consent of Avaya can be a criminal, as well as a civil offense under the applicable law. Virtualization The following applies if the product is deployed on a virtual machine. Each product has its own ordering code and license types. Unless otherwise stated, each Instance of a product must be separately licensed and ordered. For example, if the end user customer or Avaya Channel Partner would like to install two Instances of the same type of products, then two products of that type must be ordered. Third Party Components The following applies only if the H.264 (AVC) codec is distributed with the product. THIS PRODUCT IS LICENSED UNDER THE AVC PATENT PORTFOLIO LICENSE FOR THE PERSONAL USE OF A CONSUMER OR OTHER USES IN WHICH IT DOES NOT RECEIVE REMUNERATION TO (i) ENCODE VIDEO IN COMPLIANCE WITH THE AVC STANDARD Administering Avaya Infinity™ Outbound 3

## PDF page 4

(AVC VIDEO) AND/OR (ii) DECODE AVC VIDEO THAT WAS ENCODED BY A CONSUMER ENGAGED IN A PERSONAL ACTIVITY AND/OR WAS OBTAINED FROM A VIDEO PROVIDER LICENSED TO PROVIDE AVC VIDEO. NO LICENSE IS GRANTED OR SHALL BE IMPLIED FOR ANY OTHER USE. ADDITIONAL INFORMATION MAY BE OBTAINED FROM MPEG LA, L.L.C. SEE HTTP://WWW.MPEGLA.COM . Service Provider WITH RESPECT TO CODECS, IF THE AVAYA CHANNEL PARTNER IS HOSTING ANY PRODUCTS THAT USE OR EMBED THE H.264 CODEC OR H.265 CODEC, THE AVAYA CHANNEL PARTNER ACKNOWLEDGES AND AGREES THE AVAYA CHANNEL PARTNER IS RESPONSIBLE FOR ANY AND ALL RELATED FEES AND/OR ROYALTIES. THE H.264 (AVC) CODEC IS LICENSED UNDER THE AVC PATENT PORTFOLIO LICENSE FOR THE PERSONAL USE OF A CONSUMER OR OTHER USES IN WHICH IT DOES NOT RECEIVE REMUNERATION TO: (i) ENCODE VIDEO IN COMPLIANCE WITH THE AVC STANDARD (AVC VIDEO) AND/OR (ii) DECODE AVC VIDEO THAT WAS ENCODED BY A CONSUMER ENGAGED IN A PERSONAL ACTIVITY AND/OR WAS OBTAINED FROM A VIDEO PROVIDER LICENSED TO PROVIDE AVC VIDEO. NO LICENSE IS GRANTED OR SHALL BE IMPLIED FOR ANY OTHER USE. ADDITIONAL INFORMATION FOR H.264 (AVC) AND H.265 (HEVC) CODECS MAY BE OBTAINED FROM MPEG LA, L.L.C. SEE HTTP://WWW.MPEGLA.COM . Compliance with Laws You acknowledge and agree that it is Your responsibility to comply with any applicable laws and regulations, including, but not limited to laws and regulations related to call recording, data privacy, intellectual property, trade secret, fraud, and music performance rights, in the country or territory where the Avaya product is used. Preventing Toll Fraud Toll Fraud is the unauthorized use of your telecommunications system by an unauthorized party (for example, a person who is not a corporate employee, agent, subcontractor, or is not working on your company's behalf). Be aware that there can be a risk of Toll Fraud associated with your system and that, if Toll Fraud occurs, it can result in substantial additional charges for your telecommunications services. Avaya Toll Fraud intervention If You suspect that You are being victimized by Toll Fraud and You need technical assistance or support, please contact your Avaya Sales Representative. Security Vulnerabilities Information about Avaya’s security support policies can be found in the Security Policies and Support section of https://support.avaya.com/security . Suspected Avaya product security vulnerabilities are handled per the Avaya Product Security Support Flow ( https://support.avaya.com/css/P8/documents/100161515 ). Trademarks The trademarks, logos and service marks (Marks) displayed in this site, the Documentation, Hosted Service(s), and product(s) provided by Avaya are the registered or unregistered Marks of Avaya, its affiliates, its licensors, its suppliers, or other third parties. Users are not permitted to use such Marks without prior written consent from Avaya or such third party which may own Administering Avaya Infinity™ Outbound 4

## PDF page 5

the Mark. Nothing contained in this site, the Documentation, Hosted Service(s) and product(s) should be construed as granting, by implication, estoppel, or otherwise, any license or right in and to the Marks without the express written permission of Avaya or the applicable third party. Avaya is a registered trademark of Avaya LLC. All non-Avaya trademarks are the property of their respective owners. Linux® is the registered trademark of Linus Torvalds in the U.S. and other countries. Downloading Documentation For the most current versions of Documentation, see the Avaya Support website: https://support.avaya.com , or such successor site as designated by Avaya. Contact Avaya Support See the Avaya Support website: https://support.avaya.com for Product or Cloud Service notices and articles, or to report a problem with your Avaya Product or Cloud Service. For a list of support telephone numbers and contact addresses, go to the Avaya Support website: https://support.avaya.com (or such successor site as designated by Avaya), scroll to the bottom of the page, and select Contact Avaya Support. Administering Avaya Infinity™ Outbound 5

## PDF page 6

Contents Introduction .................................................................................................................................. 9 Purpose ................................................................................................................................... 9 Overview ..................................................................................................................................... 10 Editing Campaigns .................................................................................................................... 11 Creating a new campaign ...................................................................................................... 11 Editing your campaign ........................................................................................................... 12 Opening Hours TAB ............................................................................................................... 14 Dialer TAB .............................................................................................................................. 15 Overview of our dialer types ............................................................................................ 16 Preview ............................................................................................................................ 17 Preview - Using Dialer Recall Rules .......................................................................... 18 Dialer Outcome Settings / Recall Rules ..................................................................... 19 Dialer Outcome Settings ............................................................................................ 20 Overall Attempts ........................................................................................................ 21 Completed As ............................................................................................................ 21 Times Preview ................................................................................................................. 23 Timed Preview - Using Recall Rules ................................................................................ 24 Dialer Outcome Settings / Recall Rules ..................................................................... 25 Dialer Outcome Settings ............................................................................................ 26 Overall Attempts ........................................................................................................ 27 Completed As ............................................................................................................ 28 Predictive Dialer ............................................................................................................... 29 Dialer Outcome Settings / Recall Rules ..................................................................... 30 Dialer Settings ............................................................................................................ 30 Dialer Outcome Settings ............................................................................................ 31 Overall Attempts ........................................................................................................ 32 Completed As ............................................................................................................ 33 Predictive Dialer Advanced Settings – Answer Machine Detection ........................... 34 How to choose the most suitable Dialer for your Campaign ...................................... 36 Productivity TAB ............................................................................................................... 37 Auto Wrap ........................................................................................................................ 38 Call Back Time Addition ................................................................................................... 39 Change the default setting ......................................................................................... 40 Validate your by changing the Outcome Group ......................................................... 40 CLI Rotation TAB ............................................................................................................. 42 Avaya Infinity TAB ............................................................................................................ 44 Activating and deactivating campaigns ........................................................................................ 46 Controlling Campaigns .......................................................................................................... 46 Playing or pausing campaigns ......................................................................................... 46 Opening Hours ................................................................................................................. 47 Administering Avaya Infinity™ Outbound 6

## PDF page 7

Playing or pausing datasets ............................................................................................. 48 Managing Campaigns .................................................................................................................. 48 Campaign Management ........................................................................................................ 48 Copy Campaign ............................................................................................................... 49 Trash Campaign .............................................................................................................. 50 Field Manager .................................................................................................................. 51 Health Checker ................................................................................................................ 58 List Manager .................................................................................................................... 59 Outstanding Callbacks ..................................................................................................... 62 Recycle Helper ................................................................................................................. 64 Assigned Records ............................................................................................................ 66 Loading & Monitoring Data ....................................................................................................... 67 Loading a Data List ................................................................................................................ 67 Loading to an Existing Dataset ........................................................................................ 74 Load Data to an Existing Dataset .................................................................................... 74 Managing Data Lists using List Manager ............................................................................... 77 Using Bulk actions in List Manager ........................................................................................ 83 Applying a Filter to one or many Datasets using List Manager ............................................. 85 Pulling or Collating Raw Data ................................................................................................... 87 Extracting your Data .............................................................................................................. 87 Data Export ...................................................................................................................... 89 Download all data ............................................................................................................ 96 Export using a Data Template .......................................................................................... 99 Creating a Data Template ................................................................................................ 99 Using the Data Template for reports .............................................................................. 102 Filtering Data ............................................................................................................................ 104 Filters ................................................................................................................................... 104 Activating and deactivating Filters .................................................................................. 111 Scheduling Filters ........................................................................................................... 115 Internal DNC (Do Not Call) ...................................................................................................... 117 Internal DNC (Do Not Call) ................................................................................................... 117 Uploading a DNC file ...................................................................................................... 118 How to Identify a Campaign ID ...................................................................................... 120 Adding a single number to the DNC from the Administrator .......................................... 123 Export DNC List ............................................................................................................. 124 Search the DNC for a listed phone number ................................................................... 125 System Queries ........................................................................................................................ 126 Data Load History ................................................................................................................ 126 Audit Trail ............................................................................................................................. 127 Agent Callbacks ....................................................................................................................... 129 Managing Agent Callbacks .................................................................................................. 129 Administering Avaya Infinity™ Outbound 7

## PDF page 8

Outstanding Callbacks ................................................................................................... 129 Callback Manager .......................................................................................................... 131 Missing Callback Finder ................................................................................................. 132 Managing Campaigns .............................................................................................................. 134 Activating and Pausing Campaigns ..................................................................................... 134 Campaigns ..................................................................................................................... 134 Activating and Pausing Data .......................................................................................... 135 List Manager ............................................................................................................ 135 Data Import and Export ............................................................................................ 137 Managing your Desktop .......................................................................................................... 139 Hiding Campaigns ............................................................................................................... 139 Campaign display .......................................................................................................... 139 Hiding Datasets ................................................................................................................... 141 Data Import and Export .................................................................................................. 141 Bulk Hiding Datasets ........................................................................................................... 143 Limiting an Administrator’s view .......................................................................................... 145 Security Groups ............................................................................................................. 145 Reporting using Campaign Groups ....................................................................................... 151 Manage Campaign Groups .................................................................................................. 151 Campaign Groups .......................................................................................................... 151 Scheduling Reports ................................................................................................................. 153 Schedule Email Reports ...................................................................................................... 153 Export Templates ........................................................................................................... 155 Governing the reporting time ............................................................................................... 156 Time Zone ...................................................................................................................... 156 Monitoring Campaigns in the Live Environment .................................................................. 158 Dashboards ......................................................................................................................... 158 Agent Dashboards ......................................................................................................... 158 Outbound Calls .............................................................................................................. 160 How the Outbound Dashboard relates to your Campaign settings .......................... 162 Administering Avaya Infinity™ Outbound 8

## PDF page 9

Introduction Purpose This document describes the administration of the Avaya Infinity™ Outbound Campaigns. The administrators can create and manage the campaign, configure the customer datasets, and users and security groups. This document is intended for contact center, account, and workflow administrators. Administering Avaya Infinity™ Outbound 9

## PDF page 10

Overview The Avaya Infinity™ Outbound provides a framework for managing automated outbound campaigns. Administrators can create outbound campaigns, configure structured dialer rules, manage complex datasets, and monitor real-time agent and campaign performance through web-based dashboards. Administering Avaya Infinity™ Outbound 10

## PDF page 11

Editing Campaigns Creating a new campaign 1. At the Main menu, select Campaigns . 2. To create a new Campaign, click on the Add+ located in the top-right corner. 3. Assign a name to your campaign. Administering Avaya Infinity™ Outbound 11

## PDF page 12

4. Then click Create . 5. If required, use the Search function to locate your newly created campaign. Editing your campaign 1. In Campaigns on the main menu, select the Edit tool alongside the campaign under Controls to open the Campaign Manager. 2. Under the General Tab, assign your campaign a Caller ID using the drop-down menu. Administering Avaya Infinity™ Outbound 12

## PDF page 13

3. Select the Number to be used and click Save . Administering Avaya Infinity™ Outbound 13

## PDF page 14

Opening Hours TAB Managing Calling Hours can be done in a variety of ways in our system. One way is to manage the opening and closing hours of the contact centre. 1. Navigate to the Opening Hours tab. 2. Select the Time zone using the drop-down list. The time zone will typically be where your agents are located. Note that reporting will align with the Time zone nominated here. This may influence your selection. 3. Use the drop-down menu alongside the days of the week listed. 4. Place a tick alongside the days of the week the contact centre is open, leaving it blank alongside the days of the week you are closed. Administering Avaya Infinity™ Outbound 14

## PDF page 15

5. Nominate the Opening and Closing times using the drop-down menu. 6. Click Save . Dialer TAB 1. From our Dialer Type TAB, select the appropriate Dialer Types: Administering Avaya Infinity™ Outbound 15

## PDF page 16

Overview of our dialer types Preview Dialers are typically used when you want your agents to have good insight into the customer/lead details prior to dialing. Here the agent has the time to familiarise themselves with the details within the record and are ultimately personally responsible for clicking on the Dial button to progress the call. One call is launched each time a skilled agent goes Available. Preview Is our most basic dialer type. Each record will be presented to the agent’s screen. Agents will click to dial. Records will be attempted once. Preview with Recall Rules Records are presented to the agent’s screen, and agents click to dial the customer. Recall Rules offer the opportunity to re-attempt customers in a predetermined amount of time. Timed Preview Dialers will automatically dial without any manual/agent intervention. Typically, a progressive dialer is used when you want your agents to churn through a list but not drop any calls by launching more calls than you have available agents. One call is launched each time a skilled agent goes Available. Timed Preview Automatically dials the customer. Administrators can nominate the seconds before the number is automatically dialled. Administrators can nominate the number of attempts. Timed Preview with Recall Rules Automatically dials the customer. Administrators can nominate the seconds before dialling begins. Administrators can nominate the number of attempts. Recall Rules offer the opportunity to schedule when the customer record is re-attempted. Administering Avaya Infinity™ Outbound 16

## PDF page 17

Predictive Dialer The Predictive Dialer is our only dialer which manages Answer Machine Detection. Additionally, you can nominate the number of records to launch when an agent goes Available, Our Predictive Dialer when using AMD (Answer Machine Detection) will only connect a call with the Agent once it has passed AMD thereby only presenting ‘live’ customers to the agent. Administrators can nominate the number of attempts they wish to make at each record. Using the Recall Rules, you can schedule the next time you wish to attempt to call the customer after a No contact Outcome. When using Avaya Inﬁnity™ AMD, you can tweak the analysis settings. Additionally, there is the option to leave a message. Preview A basic Preview dialer will require the agent to click to dial. The dialer administrator nominates the Target Number field for the campaign. This is the most basic form of Dialer and widely utilised if you want to control the progression of attempts. Note that you cannot nominate the number of attempts on the record. Each record will be completed after the first attempt. All Records will be set to Attempt = 1 on list completion. Administering Avaya Infinity™ Outbound 17

## PDF page 18

Preview - Using Dialer Recall Rules A Preview Dialer with Recall Rules will not proceed with a call until the agent has clicked to dial. It requires manual intervention. This dialer type will apply Recall rules logic to the record or contact when dispositioned with No Contact Outcome , as those listed below. Name Description Dial Rate The default setting is 1. (Fixed setting and cannot be altered) Therefore, one call will be launched each time the agent is available. Target Number The phone number field you are utilising. Overall Attempts The number of times you want to attempt dialing the record. Administering Avaya Infinity™ Outbound 18

## PDF page 19

Name Description Complete Outcome The Outcome sets a record once all attempts are exhausted. You can change this to ‘Dialer Completed Attempts or ‘Maximum Attempts Reached’. This setting can be set up in Campaign Outcomes under Settings -> Interface Editor . Dialer Outcome Settings Recall Rules is the logic applied to re-attempting contact. For more information, see “Dialer Recall Rules”. Dialer Outcome Settings / Recall Rules Recall rules apply logic to the time of day you will re-attempt a customer. Enabling agents to re-attempt contact with the customer at a different point in their day, with the intention of increasing the likelihood of contact. The Dialer Recall Rules refer to the logic for Dialer Outcome Settings. Explanation using a possible scenario as an example, Attempt 1 I am an agent and I call Mary. Mary is my first record, and it is 9am on Monday morning. Mary doesn’t answer the call, I disposition the call No Answer Following the settings outlined above for the No Answer Rules. Attempt 2 In 1 day and 1 hours’ time, now Tuesday at 10am, Mary’s record is re-attempted. This time I get Answer Machine, and I disposition the call as Answer Machine Following the rules applied to Answer Machine. Attempt 3 In 1 day and I hours’ time, I will re-attempt Mary, now Wednesday at 11am. This will continue until I have stepped through all attempts nominated in either the Attempts or Overall Attempts, whichever is reached first. As the rules are currently laid out, this will occur 1,000 times before the record is completed Administering Avaya Infinity™ Outbound 19

## PDF page 20

(rested). Dialer Outcome Settings The Outcome Rules apply to all No Contact Outcomes, where the agent did not reach the lead nor converse with them. Outcome Description No Answer Call rings out. Answer Machine Call runs through to voicemail. Telco Error Exchange/carrier message error. Phone number error. Busy The agent reaches the customer but gets the busy tone, they are on the phone. Dialer Hangup While the call is ringing through to the lead (the customer's phone is now ringing) the dialer realises there are no agents in the call centre available to take the call, so it stops ringing. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Dialer Abandoned The dialer has dialled the lead and made a connection but finds there are no agents available to take the call, so the dialer abandons the call, hanging up on the customer. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Administering Avaya Infinity™ Outbound 20

## PDF page 21

Overall Attempts Overall Attempts: Completed Outcome Calculates + + + = No Answer, Answer Machine, Telco Error, Busy, Dialer Hangup and Dialer Abandoned until my Overall attempts total has been reached before Outcoming the record. Is the Outcome the Dialer will use to dispose of the record when the maximum attempts at the record have been reached. This setting can be changed to in Setup-> Interface Editor -> Outcomes . For more information, see “Dialer Completed Attempts”. For Example, using my updated Overall Attempts and Completed Outcome below: I call my customer Mary. Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer Once the dialer realises that Attempt 4 is Outcomed with another No Contact call result, it will update the final Outcome to Max Attempts Exhausted . Completed As To know the final no contact outcome, use the Administering Avaya Infinity™ Outbound 21

## PDF page 22

Completed As no contact outcome results to finalise the call. The Overall Attempts in this instance will be set higher than the Outcome. In this instance, if I call Mary and get the following call results, Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer Attempt 5 = Telco Error Attempt 6 = No Answer According to these settings, the dialer is now waiting for 3 x No Contact Outcomes of the same type before it completes the record. The dialer would complete the record with Max Attempts No Answer after the 6th attempt, and the 3rd Answer Machine outcome. Administering Avaya Infinity™ Outbound 22

## PDF page 23

Times Preview A Timed Preview dialer will automatically dial without any manual/agent intervention. Typically, a Timed Preview Dialer is used when you want your agents to churn through a list but not drop any calls by launching more calls than you have available agents. You can use other settings to speed this up further if you choose. Look out for our Accelerated Dialing Guide. This dialer type will Automatically dial the record. Timed Preview Settings Dial Rate Set to 1 (fixed setting cannot be altered). One call will launch each time an agent becomes available. Target Number Select the phone number field you are utilising. Overall Attempts Select the number of times you want to attempt dialing the record. Completed Outcome Select the Outcome the system will fix to completed system attempts. Administering Avaya Infinity™ Outbound 23

## PDF page 24

Timed Preview - Using Recall Rules A Timed Preview Using Recall Rules will automatically dial without any manual intervention and will apply Recall rules logic when the record/contact is dispositioned with a No Contact Outcome, per the list below (under Dialer Outcome Settings ). This dialer type will automatically dial the record. Timed Preview Settings Dial Rate Set to 1 (fixed setting cannot be altered). One call will launch each time an agent becomes available. Target Number Select the phone number field you are using. Overall Attempts Select the number of times you want to attempt dialing the record. Completed Outcome Select the outcome the system will fix to completed system attempts. Administering Avaya Infinity™ Outbound 24

## PDF page 25

Dialer Outcome Settings / Recall Rules Recall rules apply logic to the time of day you will re-attempt a customer. Enabling agents to re-attempt contact with the customer at a different point in their day, with the intention of increasing the likelihood of contact. The Dialer Recall Rules refer to the logic for Dialer Outcome Settings: Note: All outcomes are a result of No Contact Explanation using a possible scenario as an example: Attempt 1 I am an agent and I call Mary. Mary is my first record, and it is 9am on Monday morning. Mary doesn’t answer the call, I dispose of the call No Answer. ❖ Following the settings outlined above for the No Answer Rules. Attempt 2 In 1 day and 1 hours’ time, now Tuesday at 10am, Mary’s record is re-attempted. This time I get Answer Machine, and I disposed of the call as Answer Machine. ❖ Following the rules applied to Answer Machine. Attempt 3 In 1 day and I hours’ time, I will re-attempt Mary, now Wednesday at 11am. This will continue until I have stepped through all attempts nominated in either the Attempts or Overall Attempts, whichever is reached first. As the rules are currently laid out, this will occur 1,000 times before the record is completed (rested). Administering Avaya Infinity™ Outbound 25

## PDF page 26

Dialer Outcome Settings The Outcome Rules apply to all No Contact Outcomes, where the agent did not reach the lead nor converse with them. Outcome Description No Answer Call rings out. Answer Machine Call runs through to voicemail. Telco Error Exchange or carrier message error. Phone number error. Busy The agent reaches the customer but gets busy tone, they are on the phone. Dialer Hangup While the call is ringing through to the lead (the customer's phone is now ringing) the dialer realises there are no agents in the call centre available to take the call, so it stops ringing. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Dialer Abandoned The dialer has dialled the lead and made a connection but finds there are no agents available to take the call, so the dialer abandons the call, hanging up on the customer. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Administering Avaya Infinity™ Outbound 26

## PDF page 27

Overall Attempts Overall Attempts: Completed Outcome Calculates + + + = No Answer, Answer Machine, Telco Error, Busy, Dialer Hangup and Dialer Abandoned until my Overall attempts total has been reached before Outcoming the record. Is the Outcome the Dialer will use to dispose of the record when the maximum attempts at the record have been reached. ***This can be changed to something more meaningful in Setup-> Interface Editor -> Outcomes . For more information, see “Dialer Completed Attempts”. For Example, using my updated Overall Attempts and Completed Outcome below. I call my customer Mary. Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer The dialer will calculate each no contact attempt until it reaches the nominated Overall Attempts. Once the dialer realises that the maximum attempts has been reached, in this case 4 x No Contact call results, it will update the final Outcome to ‘Max Attempts Exhausted’, according to my customised settings. Administering Avaya Infinity™ Outbound 27

## PDF page 28

Completed As If you were wanting to know the final no contact outcome, you would use the ‘Completed As’ no contact outcome results to finalise the call. The Overall Attempts in this instance will be set higher than the Outcome Attempts. In this instance, if I call Mary and get the following call results, Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer Attempt 5 = Telco Error Attempt 6 = No Answer According to the settings I have put in place, the dialer is now waiting for 3 x No Contact Outcomes of the same type before it completes the record. The dialer would complete the record with Max Attempts No Answer after the 6th attempt, and the 3rd Answer Machine outcome. Administering Avaya Infinity™ Outbound 28

## PDF page 29

Predictive Dialer A predictive dialer will allow the administrator to set the number of calls launched at a time. Typically, this will be greater than one, therefore launching more calls than agents available. Administering Avaya Infinity™ Outbound 29

## PDF page 30

Dialer Outcome Settings / Recall Rules Recall rules apply logic to the time of day you will re-attempt a customer. Enabling agents to re-attempt contact with the customer at a different point in their day, with the intention of increasing the likelihood of contact. The Dialer Recall Rules refer to the logic for Dialer Outcome Settings. Note: All outcomes are a result of No Contact. Explanation using a possible scenario as an example: Attempt 1 I am an agent and I call Mary. Mary is my first record, and it is 9am on Monday morning. Mary doesn’t answer the call, I dispose of the call No Answer. Following the settings outlined above for the No Answer Rules. Attempt 2 In 1 day and 1 hours’ time, now Tuesday at 10am, Mary’s record is re-attempted. This time I get Answer Machine, and I disposed of the call as Answer Machine. Following the rules applied to Answer Machine. Attempt 3 In 1 day and I hours’ time, I will re-attempt Mary, now Wednesday at 11am. This will continue until I have stepped through all attempts nominated in either the Attempts or Overall Attempts, whichever is reached first. As the rules are currently laid out, this will occur 1,000 times before the record is completed (rested). Dialer Settings Administering Avaya Infinity™ Outbound 30

## PDF page 31

Answer Machine Detection is AVAILABLE on this dialer. Answer Machine Detection will often be referred to as AMD. AMD listens to the way the call is answered to determine whether or not there is a ‘live’ caller on the phone or not. The benefit of AMD is that it will only send agents calls where it has detected a ‘live’ call and will automatically dispose of all others itself with a No Contact self-determined outcome. A predictive dialer requires a large pool of agents. ● Use a predictive dialer when you have a large agent pool or else you will increase the likelihood of hanging up on customers because there are not sufficient agents available to take the connected call. ● Be mindful of the Dial Rate and monitor the Dialer Hang-ups and Dialer Abandonment Rates. Predictive Dialer Settings Dial Rate Set by the administrator, the dialer can launch more than 1 call at a time. Target Number Select the phone number field you are utilising. Overall Attempts Select the number of times you want to attempt dialing the record. Completed Outcome Select the Outcome the system will fix to completed system attempts. AM Detection Set to ON for a Predictive Dialler but can be turned OFF by the Administrator. Dialer Outcome Settings The Outcome Rules apply to all No Contact Outcomes, where the agent did not reach the lead nor converse with them. Outcome Description No Answer Call rings out. Administering Avaya Infinity™ Outbound 31

## PDF page 32

Outcome Description Answer Machine Call runs through to voicemail. Telco Error Exchange or carrier message error. Phone number error. Busy The agent reaches the customer but gets the busy tone. Dialer Hangup While the call is ringing through to the lead (the customer's phone is now ringing) the dialer realises there are no agents in the call centre available to take the call, so it stops ringing. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Dialer Abandoned The dialer has dialled the lead and made a connection but finds there are no agents available to take the call, so the dialer abandons the call, hanging up on the customer. This counts as an attempt. The record is recycled according to the dialer rules set for that outcome. Overall Attempts Overall Attempts: Completed Outcome Calculates + + + = No Answer, Answer Machine, Telco Error, Busy, Dialer Hangup and Dialer Abandoned until my Overall attempts total has been reached before Outcoming the record. Is the Outcome the Dialer will use to dispose of the record when the maximum attempts at the record have been reached. This setting can be changed in Setup-> Interface Editor -> Outcomes . For more information, see “Dialer Completed Attempts”. Administering Avaya Infinity™ Outbound 32

## PDF page 33

For Example, using my updated Overall Attempts and Completed Outcome below. I call my customer Mary. Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer The dialer will calculate each no contact attempt until it reaches the nominated Overall Attempts. Once the dialer realises that the maximum attempts has been reached, in this case 4 x No Contact call results, it will update the final Outcome to Max Attempts Exhausted , according to my customised settings. Completed As If you were wanting to know the final no contact outcome, you would use the ‘Completed As’ no contact outcome results to finalise the call. The Overall Attempts in this instance will be set higher than the Outcome Attempts. Administering Avaya Infinity™ Outbound 33

## PDF page 34

In this instance, if I call Mary and get the following call results: Attempt 1 = No Answer Attempt 2 = Busy Attempt 3 = Answer Machine Attempt 4 = No Answer Attempt 5 = Telco Error Attempt 6 = No Answer According to the settings I have put in place, the dialer is now waiting for 3 x No Contact Outcomes of the same type before it completes the record. The dialer would complete the record with ‘Max Attempts No Answer’ after the 6th attempt, and the 3rd Answer Machine outcome. Predictive Dialer Advanced Settings – Answer Machine Detection Where our Predictive Dialer and having purchased Answer Machine Detection Licenses our Answer Machine Detection Advances Settings can be made available. These settings will allow you to manage the sensitivity of AMD. Administering Avaya Infinity™ Outbound 34

## PDF page 35

With our Answer Machine Detection, each call is analysed for Silence and Noise to decipher whether there is a ‘live’ caller or not. All calls detected as an Answer Machine will be outcome as such, all ‘live calls’ will be immediately connected with an Agent. Advanced Predictive Dialer Settings for Answer Machine Detection Total Analysis Time Total time in milliseconds that analysis time occurs. Max Abandon % The system will monitor the X% of abandonment to ensure this number is not exceeded. Silence Threshold The volume to consider a person is speaking or not. Initial Time in milliseconds for there to be silence after the call is answered to result in AMD “silent-initial” status. After Intro Time in milliseconds after an initial non-silent greeting to result in a result “silent-after-intro” with a status of person. Max Session Time in milliseconds of total silence before we allow detection to complete. Noise Max Intro Time of initial introduction (measured in milliseconds) where the system is listening for talking to determine the status of the person. Administering Avaya Infinity™ Outbound 35

## PDF page 36

Min Length Time (measured in milliseconds) to be considered a word. Inter Silence Time (measured in milliseconds) to be considered a word break. Max Count If there is X number of noise hits (words) the result would be considered “max count” and the determination of Answer Machine. Message Playback Answer Machine Reached When an Answer Machine is reached, you may select to play a pre-recorded message to be left on the machine. Dialer Abandoned If the Dialer is dispositioned with ‘Dialer Abandoned’ you may choose to play a message to the call recipient in such an event. Answer Machine Detection Analysis How to choose the most suitable Dialer for your Campaign Administering Avaya Infinity™ Outbound 36

## PDF page 37

We have 5 different Dialler Types available for you to select from. When selecting your dialer type, think in terms of: ● Your customers: How familiar should your agents be with your customers before dialling? Very familiar then a Preview dialer where the agent decides when to initiate the call may be best. A little familiar, you could use a Timed Preview dialer and delay the initiation of the call for a few seconds or not at all familiar, then a Timed Preview or Predictive Dialler set to initiate the call immediately would be suitable. ● What is your data like? If you know your calling data is correct and you are likely to reach your customers, then a Preview or Progressive dialer may be preferred. Or if you have sourced your data and contact rates are typically patchy, then a Predictive Dialer may be preferential using Answer Machine and Voice detection to only connect your agents with live customers. ● How many agents do you have in your contact centre? Predictive Dialers work better with more than 15 agents which will reduce the risk of hanging up on customers which is possible with high dial rates. Preview and Timed Preview diallers work well with any size contact centre. ● What should the customer experience be? ● How many records are in your data list? ● How long do you have to get through it? ● What is your agent's average handle time? These should all be a consideration when selecting your dialer type and when setting up the rules for the dialler. Productivity TAB Our Productivity tab is split into two sections: ● Auto Wrap ● Call Back Time Addition (for Campaign Callback) Administering Avaya Infinity™ Outbound 37

## PDF page 38

Auto Wrap Wrap refers to the time the agent spends on the record AFTER the customer has hung up and before they go to their next status i.e., Available, Pause or Log out. Often in Contact Centers this time is referred to as wasted time (unless you require your agent to take lengthy after call notes). Auto Wrap facilitates the Administrator in managing the length of time your agents can spend in an after-call wrap status and determine their next status, either Pause, Available or Logged out. Note: All of these calls will Timeout with the same Outcome. If you make the Outcome and the Agent status unique, you can identify when and how often this is occurring. Enable Auto Wrap by ticking the box. Administering Avaya Infinity™ Outbound 38

## PDF page 39

Set the length of time you will allow your agent to remain in that status until the system automatically changes their state Which Outcome will you allocate to the Record you are automatically dispositioning? You could make a new status called Auto Wrap Call . Go to Setup-> Interface Editor -> Outcomes to make a new Outcome. Don’t forget to link it with an Outcome Group. You have three options: 1. Place the agent back into available. 2. Place the agent on Pause. 3. Log them out. Be aware that if your agent walks away to say get a glass of water at the end of the last call and you automatically disposition them into an Available Status, the next call can drop into their headset without them being present to take the call. Pause reason. If you put the agent on pause, you can select the Pause Status . Making a new Pause Status called Auto Wrap, would be optimal so you can run a report to see how often this is occurring in your contact centre and to which agents. A new pause reason can be set up in Settings -> Pause Reasons . Call Back Time Addition Refers to Campaign Callback time. ● There are two types of call back, Agent Callback, and Campaign Callback. Campaign Callbacks come back to the Group of Agents Skilled to the Campaign rather than an individual Agent. Here you are pre-setting the time the Campaign Callback is scheduled to return to the agents. Administering Avaya Infinity™ Outbound 39

## PDF page 40

Our default setting is 7 days. If you want to change the setting to anything other than 7 days. It requires a two-step process: Change the default setting I suggest 2 hours, this ensures the calendar which pops up for the agent is set for that day (not a week ahead as the 7 day default calendar). Validate your by changing the Outcome Group Change the outcome group and launch a calendar for agents to nominate the negotiated callback date and time. 1. Go to Setup on the Main Menu -> Interface Editor -> Outcome Groups -> Callback (Campaign) and make the following change. 2. Select the Edit tool alongside the Callback (Campaign). Administering Avaya Infinity™ Outbound 40

## PDF page 41

3. Place a tick in the box alongside the Display Call Back Dialog . Administering Avaya Infinity™ Outbound 41

## PDF page 42

4. Save your changes. CLI Rotation TAB Utilise this feature if you would like to increase the chances of your customers picking up the phone whilst decreasing the likelihood of your phone numbers being marked as SPAM. CLI Rotation is a fantastic tool to help you do these things. Administering Avaya Infinity™ Outbound 42

## PDF page 43

How does it work? Say, I am an agent, if I use the configuration below. For my 1 st Attempt calling Mary Baker, I will use 61735171852 as my CLI. For my 2 nd Attempt calling Mary Baker, I will use 61290642904 as my CLI. For my 3 rd Attempt calling Mary Baker, I will use 61290642903 as my CLI. For my 4 th Attempt calling Mary Baker, I will use 61290671469 as my CLI. Now when Mary looks at her mobile, she will see missed calls from various numbers not multiple missed calls from the same unknown number, therefore increasing the likelihood of Mary answering her phone and decreasing the likelihood of the calls being marked as SPA. If I had configured more than 3 attempts when I set up my Dialer, the Caller ID set on the General tab of my campaign will be used for every attempt thereafter. 1. Click Add+ to create a new CLI Rotation entry. Ideally when you configure your CLI Rotation, you would have an entry for every attempt you have configured for the campaign dialer. If I had 4 attempts at contact, then I would enter 4 x CLI Rotation Entries. Administering Avaya Infinity™ Outbound 43

## PDF page 44

2. Use the drop-down list to select the numbers you wish to present to the customer on each attempt. 3. Click SAVE . Avaya Infinity TAB This function enables the Administrator to Group Campaigns. 1. Click the Avaya Infinity TAB on the Campaign Manager. Administering Avaya Infinity™ Outbound 44

## PDF page 45

2. Use the dropdown list to select the Infinity Queue Group. 3. Click Save . Administering Avaya Infinity™ Outbound 45

## PDF page 46

Activating and deactivating campaigns Controlling Campaigns Activating and De-activating Campaigns can be done in a variety of ways which will be addressed below. Playing or pausing campaigns Under the Campaigns Menu and alongside your campaign you will find the following controllers: Here, you can dynamically override the Opening and Closing Hours of the campaign by Pausing and Playing your Campaign at will. Simply click on the Play button to release records and click on the Pause button to stop records being released to agents. Administering Avaya Infinity™ Outbound 46

## PDF page 47

Opening Hours Another way to manage the Campaign is by using the Opening Hours to control when the campaign starts and finishes. 1. Click Campaign -> Campaign Manager -> Opening Hours. 2. Set the Timezone using the dropdown locations. For wherever in the world the Time zone is set, the opening and closing times will apply for each Campaign. 3. Set Opening Hours . 4. Place a tick alongside the days of the week you wish for the Campaign to operate. Any day without a Tick the Campaign will not operate. 5. Set the opening and closing times applicable for the Campaign. You could use this feature to schedule how the Campaign will operate during the week. Note I have not ticked every day, and I have changed my opening and closing times each day. Administering Avaya Infinity™ Outbound 47

## PDF page 48

Playing or pausing datasets Another way to manage the Campaign is by Activating and Pausing the Datasets. You can have any number of data sets running at the same time for the one campaign, click Campaigns from the drop-down menu choose List Manager . Managing Campaigns Campaign Management Under the Campaigns Menu and alongside the campaign names you will find the controls. We are looking at the final control, which exposes a larger menu option when selected. Administering Avaya Infinity™ Outbound 48

## PDF page 49

The dropdown menu will expose the following menu options: In the pages that follow we will run through the purpose of these functions and how to use them. Copy Campaign Copying Campaign is a quick and easy way to populate a system with new Campaigns. Administering Avaya Infinity™ Outbound 49

## PDF page 50

The function will copy the Campaign, the Interfaces (Agents Screens), customized Outcomes/Dispositions, the Skill and any Filters you have configured on the original campaign. TIP: Use the copy function once you have your Original completely set up with your customised settings to save time. 1. Select the Copy function from the menu. a. Name the new Campaign. b. Select the Create button to save your changes. Trash Campaign Trashing a Campaign will remove it from the system. If a Campaign is deleted the reporting is also removed from the system. 1. Select Trash Campaign from the drop-down list. Administering Avaya Infinity™ Outbound 50

## PDF page 51

2. The system will prompt you for certainty that you want it to carry out the removal from the system. Tip: If you want to clean up your desktop, use our Campaign Display function to Hide your unused Campaigns from the desktop while retaining the ability to report. Click Setup-> Campaign Settings -> Campaign Display . If you delete a Campaign in error. Contact us immediately. There is a window of opportunity where it can be retrieved. Field Manager Our system uses fields to insert or capture essential information that the agent uses or collects from the customer's call. Administering Avaya Infinity™ Outbound 51

## PDF page 52

What is a field? A field is the way we store information pertaining to your customer. One example of a field is the customers First Name, another is their Surname, another is their Work Phone Number. Each field name holds information. Some information you may have at hand to share with the agent through the use of Fields on the Agents Interface Page. Other fields (also available on the Agents Interface) may be created with the intention for the agent to collect information whilst on the call, for example Preferred method of Contact. Your basic campaign will be created with our default fields. You can add to this list whenever you like. Adding NEW Fields 1. Select Field Manager from the drop-down list. 2. Click Add+ to create a new field. Administering Avaya Infinity™ Outbound 52

## PDF page 53

3. Name it then select the Type of field from the drop-down list. Administering Avaya Infinity™ Outbound 53

## PDF page 54

Types of Fields available to choose from Field Name Description Text (Short) Will store up to 65 characters. Text (Long) Will store unlimited characters. Administering Avaya Infinity™ Outbound 54

## PDF page 55

Date/Time Will give your agents a Calendar and Time fields in order to set appointments. It will appear as follows on the agent interface when configured as an ‘editable’ field. The format for importing to a Date/Time Field via API or via uploading the data manually is: YYYY-MM-DD HH:MM:SS. Currency With Dollars with two decimal placements for cents. True False Will appear as a tick box on the Agents Screen and will appear as a 1 in the report if ticked and a 0 if unticked. The appearance of this field is displayed below when configured at ‘editable’. Number (No Decimal Places) Number field without decimal places. Number (with Decimal Places) Number field with two decimal places. Phone Number All phone number fields need to be this type in order for the dialer to acknowledge them. The system will only accept numbers that have a Country Code followed by the number with no spaces. Administering Avaya Infinity™ Outbound 55

## PDF page 56

Field Name Description No need for the international access code, the system will add this. i.e., expected input is as follows: 61413222444 Australian Country Code = 61 Followed by the number, dropping the leading 0 = 0 413222444 Email Address This field type ensures it can see an @ and a .com as standard email formatting. For example, xxx@xxx.com Lookup The Lookup field allows the agent to select from a list of set values. It should be entered as follows when configuring. i.e., Red Blue Green Calculated Is a field utilised for our ‘Product’ resource which is a part of our Inbound function. Product is a resource released only to customers who require the shopping product. Credit Card Number These fields all relate to Credit Card details. On our system these fields are stored in an encrypted format. *** As we move towards more secure payment methods, we encourage customers not to have agents enter sensitive information on the interface which is then subsequently stored. Credit Card CVV Credit Card Expiry MM Credit Card Expiry YY Administering Avaya Infinity™ Outbound 56

## PDF page 57

Caution when changing Field Types If you had a field configured as a Text Short field, your agents had been using the Campaign for some time and entering information into the field name. Then you decided it did not allow for enough characters, and you changed it to become a text long field. In these circumstances, when you change the field type, all of your existing information stored under the field will be lost. Because you have altered the database storage for the field, there is a shift in the backend and stored information is lost to make way for new information. Solution: A work around would be to create a new field name, which is the field type you desire and replace it on the Agent Interface, this way both the new and historic information is available. Administering Avaya Infinity™ Outbound 57

## PDF page 58

Health Checker If you have any problems with your Campaign you can run a ‘Health Checker’ which will establish if there are any issues. Click Campaign -> Dropdown menu -> Health Checker. Error Example Here, as expected, the system is telling me I don’t have a Dataset on the Campaign (there is no list of customer details) therefore nothing to dial. Successful Error check Example Administering Avaya Infinity™ Outbound 58

## PDF page 59

List Manager If you wanted to load a list manually you would use List Manager. List Manager is also one of the ways you could monitor how your list is performing. 1. Select ‘Get Upload Template’ to download a .csv file with your current fields which will be presented in the form of headers across the top of the spreadsheet. Administering Avaya Infinity™ Outbound 59

## PDF page 60

The spreadsheet will load to your Downloads (top righthand corner of your page). 2. Open the spreadsheet. 3. Populate the file with customer information. 4. Once you have finished loading customer details, SAVE your changes. Note: The file type must remain as a .csv file. It is the only file type the system will accept. If you click SAVE , it will update the download document already labelled with your Campaign number. Administering Avaya Infinity™ Outbound 60

## PDF page 61

5. Navigate back to List Manager. 6. Click on Choose File and link it with your saved and populated template. Then Name your Dataset (I like my datasets to have a loaded date). 7. Then click Upload and Load Data Now to load your data into the system. 8. As you load your data, it will populate in the area below. Administering Avaya Infinity™ Outbound 61

## PDF page 62

9. A more thorough and extensive explanation of List Manager can be found under Section 12 Loading a Data list. For more information refer to the “Loading a Data List” section. Outstanding Callbacks Agents have the ability to set Agent Callbacks which will be returned only to the Agent which set the callback. There will be circumstances where you may want to know who and when the call backs on a Campaign are scheduled. For example, you want to wrap up a Campaign and want the callbacks completed, an agent may be sick or on leave, an agent may have left. In these instances, you would use Outstanding Callbacks under the Campaigns Menu. Administering Avaya Infinity™ Outbound 62

## PDF page 63

1. Click Drop Down Menu -> Outstanding Callbacks. 2. Enter your search details. Agent : if you are looking for Agent specific details, select their name from the list Campaign : Select a Campaign, if one is not already displayed. From Date: To Date: Enter your search parameters 3. Click Search Callback. 4. Click on the Id to manage the callback individually. 5. Use the re-allocate the callback use the Date/Time : field to reschedule the callback time and Administering Avaya Infinity™ Outbound 63

## PDF page 64

Assign to User: to allocate the call to a new agent using the drop-down list if required SAVE your changes Recycle Helper Recycle Helper can assist in a number of ways Administering Avaya Infinity™ Outbound 64

## PDF page 65

If you are using our recall rules, early on when the list was fresh, spacing out the re-attempt on the record was logical. But as the list dwindles, the re-attempts become sporadic. Recycle All can reset all of the clocks on the records, bringing everything up to be re-attempted immediately. You will be asked to affirm your decision before proceeding. Maybe you want to recycle some outcomes but not all. For example, you want to recycle all of the No Contact outcomes but want the Campaign Callbacks to retain their original date, then Selective Recycle call helps you achieve this. Selective Recycle will expand your options for nominating what you wish to recycle. Either click on the adjacent to the Outcome to recycle the outcome. Or place a tick alongside all of the Outcomes then Recycle. Administering Avaya Infinity™ Outbound 65

## PDF page 66

Assigned Records You may find you have instances where you pull your data, and you find agents still have records assigned to them. This can be because they shut down their PC without outcoming a call, they have connectivity issues which causes them to shut down or a myriad of other reasons. You will notice this in your data as follows. You will be looking in the Assigned Column: Administering Avaya Infinity™ Outbound 66

## PDF page 67

Note: Assigned = 1 is the agent actively working on a customer record. If you pull this data during working hours, while the Agents are actively working the data list, it may well be valid that they have an active customer. Therefore, this is best assessed when the list isn’t being worked on. Loading & Monitoring Data Loading a Data List 1. At the main menu, select Campaigns . Administering Avaya Infinity™ Outbound 67

## PDF page 68

2. Navigate or search for your Campaign. Administering Avaya Infinity™ Outbound 68

## PDF page 69

3. Using the dropdown menu, select List Manager . 4. Click on Get Upload Template to download the .csv file to populate with the customer’s details. 5. The file will save to your Downloads and can be accessed from the top right of your Avaya Screen. Open the .csv file. Administering Avaya Infinity™ Outbound 69

## PDF page 70

6. Populate the blank dataset with the customers details beneath the appropriate header. 7. Save your changes. Note the name of your saved document. Administering Avaya Infinity™ Outbound 70

## PDF page 71

8. Navigate back to List Manager . 9. At the prompts: ● Choose File : Locate and open your saved document. ● Data Set Name : Enter a name. This name will be reflected throughout the system. You can include the date while loading the data. ● Click Upload & Load Data Now . 10. You will notice firstly the success banner followed by the data loaded below. Administering Avaya Infinity™ Outbound 71

## PDF page 72

Following is an example of a campaign with a few datasets loaded: Administering Avaya Infinity™ Outbound 72

## PDF page 73

11. Note that all Data is loaded in an Inactive state. Use your Play and Pause controls to manage the status of the dataset. Administering Avaya Infinity™ Outbound 73

## PDF page 74

Loading to an Existing Dataset You will notice, as you begin loading data, another feature has become available, Existing Dataset . For Example, you loaded some data on July 1 st and more data has become available. You would like to keep your data for the month contained in one dataset. You can do this using the Existing Dataset feature to load your data. Load Data to an Existing Dataset 1. Choose your file as you usually would and click Existing Dataset . This changes the Datasets to a list to choose where you would like to upload your data Administering Avaya Infinity™ Outbound 74

## PDF page 75

2. Open the dropdown menu. 3. Select the target Dataset. 4. Click Upload & Load Data Now . Administering Avaya Infinity™ Outbound 75

## PDF page 76

5. Once again you will get the success banner, and you will notice the size of your original dataset has increased to encompass the newly loaded data. Administering Avaya Infinity™ Outbound 76

## PDF page 77

Managing Data Lists using List Manager Below we will look closer at the meaning for each of the List Manager Data headings and how it will keep you informed on the progress of your data. Feature Heading Explanation When you want to nominate the data, place a tick in the adjacent box. Id Is the datasets unique Identifier. If I were using an API, I would use the ID listed here as a destination for my data to be inserted into a list. Dataset Name Is the name you allocate to the dataset when you upload a list. Total Is the total number of records loaded to the list. Avail Is the number of records currently available. If total is the number of records loaded to the list, the number available to be dialled is less the number of records currently marked as Completed in their Outcome definition. This is dynamic and therefore will fluctuate as records are attempted and Outcomed. %Avail The number of records currently available as a % Available/Total * 100 = %Avail Administering Avaya Infinity™ Outbound 77

## PDF page 78

Feature Heading Explanation %Complete The Number of records tagged with an Outcome which has Completed the customer record out of the list as finalised. Completed/Total * 100 = %Complete Administering Avaya Infinity™ Outbound 78

## PDF page 79

Feature Heading Explanation Today Today and Now relate to your Recall Rule in Campaign Data and how regularly the attempt cycle has been configured i.e., You may have records becoming available throughout the course of the day but they are not available Now. The number of records which will become available during the course of the workday. Now The number of records available to be dialled immediately. Fresh In our system a Fresh record is on Attempt = 0. Fresh is the number of customer records not yet attempted for the first time. Contacted Setup ->Interface Editor -> Outcome Groups Outcome Groups tell the dialer what to do with a record. The stats here are informing you of how your Customer Records are being Outcomed/Dispositioned. Contacted Anything marked at Is Contact will be tallied below. Contact should resemble a conversation customer. Completed Completed Any outcome with a tick adjacent to Is Complete in the Outcome/Disposition will be reflected below Callbacks Callback Any record marked with Call Back – Agent will be tallied below. Agent callbacks only return to the Agent who set the callback. The Dataset needs to be active for the Agent Callback to return. Administering Avaya Infinity™ Outbound 79

## PDF page 80

Administering Avaya Infinity™ Outbound 80

## PDF page 81

Feature Heading Explanation Active Indicates the current status of the Dataset. Use the Controls to either Play or Pause the Data within the Dataset. Any number of Datasets within a campaign can be active at the same time. Controls Play Pause Rename Dataset Enter a new name. Trash Dataset If you trash a dataset your reporting for the trashed dataset will be lost. TIP: HIDE it instead Check Agent Callbacks will return a tally of the number remaining to be fulfilled. Administering Avaya Infinity™ Outbound 81

## PDF page 82

Recycle Will reset all values on your stored data returning the recall time to 0:00:00, to be recalled immediately. Agent Callbacks are excluded from this reset. Administering Avaya Infinity™ Outbound 82

## PDF page 83

Using Bulk actions in List Manager As you begin using the system and uploading more data, you may want to manage it, using our Bulk Action tool will enable you to manage a number of data lists at the one time. You can choose to Play, Pause, Trash or Hide a number of campaigns at once. 1. First select the datasets you wish to manage by placing a tick alongside them in the first column. 2. Choose the Bulk Action from the dropdown list (Bulk Hide, Play, Pause or Trash). Administering Avaya Infinity™ Outbound 83

## PDF page 84

3. Click on the Arrow to execute the task. 4. You will be prompted to confirm your selection. Confirm your selection or cancel if you do not wish to execute the Bulk task. Administering Avaya Infinity™ Outbound 84

## PDF page 85

Applying a Filter to one or many Datasets using List Manager This can be completed as a bulk action task where you allocate the filter to any number of datasets or just a single one. Note: You will have already created the Filter. Filters are created under Data -> Filters. For more information, see the Filters section. If you have copied a campaign, if there was a filter on the initial campaign, it will also copy to the new campaign. 1. Select which datasets should be allocated the Filter by ticking the box in the first column Administering Avaya Infinity™ Outbound 85

## PDF page 86

2. Select the filter from the drop-down list. 3. Once Selected you will notice your Dataset is reset to incorporate the filtered parameters. Administering Avaya Infinity™ Outbound 86

## PDF page 87

Pulling or Collating Raw Data Extracting your Data After you have uploaded the list and agents have begun or finished cycling through the data you will want to pull the data to collate the Outcomes. 1. At the main menu select Data -> Import & Export . 2. Rather than trawling through the system looking for your Dataset, it is worthwhile using the Search Criteria. Select your campaign from the dropdown menu and click Go > . Administering Avaya Infinity™ Outbound 87

## PDF page 88

You have a few options here which we will explore. Administering Avaya Infinity™ Outbound 88

## PDF page 89

Data Export If you are wanting to target a particular dataset, it is then important that you use the adjacent controls to select the campaign.   Select Data Export from the dropdown menu. This report will only return records which have an Outcome because they have already been attempted. All records which have not yet been attempted at least once will not be included. Administering Avaya Infinity™ Outbound 89

## PDF page 90

Report Type: use the radio button to select the Report type The Standard report enables you to filter the results based on the criteria below. This report will list the most recent outcome against the record. The all attempts report will list all attempts against the record. Your options are limited to only reporting on the selected dataset although you can nominate a date range. Export Filters Administering Avaya Infinity™ Outbound 90

## PDF page 91

You can nominate a number of Outcomes to filter a report. For example, you may group Administering Avaya Infinity™ Outbound 91

## PDF page 92

up all of your unsuccessful outcomes for further analysis. You can nominate one or a group of Agents to filter a report. This can be done in unison with the Outcome filter or without. Between Dates From the calendar provided, select the reporting period Export Type: select one When you are using Selected Dataset, the report will encompass only the dataset you selected the dropdown menu from. When nominating the All Campaign Dataset, the report will span every dataset on the Campaign. When using this feature, the report can be extensive, use the data parameters or filters to whittle the report down to only the content you require. Template Our default report will return information we have collected from the call i.e., Time, Outcome, Agent etc in addition to the information loaded against the customer's record. Use Template to throttle the report to only the information you require by only nominating the ‘fields’ you want included in the report, Click Export to execute the report using the parameters applied. Administering Avaya Infinity™ Outbound 92

## PDF page 93

The exported file will typically save to your Downloads as a .csv file. The exported report will look similar to the below. All of the information we have collected from the call is contained in the highlighted red section. The information to the right, indicated by the blue arrow, is the information loaded to the dataset for the purposes of the call. If here you had fields where it was intended for the agent to collect information from the call, those fields will also be shared in the report. Reports will differ depending upon the parameters. Report Header Description AgentName The Agent who handled the conversation. When using a Predictive Dialer and where the call Outcome result is ‘No Contact’, you can expect this field to be blank as The Dialer has provided the outcome. callid The CallId is the unique identifier The Dialer has attributed to the call. OutcomeName The Outcome currently attributed to the Record. This can be set by the Agent or the Dialer. CallBackDateTime Where an Agent Callback is the call result, the Callback date and time will be listed here. InitiativeName The name of the campaign. DataSetName The Name allocated to the Data list when it was created. Id The record ID. cs_90_original_id Original Record ID. Administering Avaya Infinity™ Outbound 93

## PDF page 94

Report Header Description OutcomeId Each Outcome in each campaign has its own unique ID. The ID of the Outcome is listed here. If you wanted to API an Outcome, you would use the Outcome ID to allocate the record with an Outcome. OutcomeUpdateDateTime The Date and time the record was attributed the Outcome. This will be the finalisation of the call. Administering Avaya Infinity™ Outbound 94

## PDF page 95

Report Header Description Assigned This field should be blank. Where the field is Assigned =1, it means the agent currently has the record open and the call allocated to them. If it is out of hours, then for whatever reason, the agent exited the record without providing an Outcome. TIP: in these instances, use Recycle Assigned Records to release the call from the agent. Attempts Our Call attempts begin at 0. Our count for the number of times the customers record has been attempted. Data list Fields Hereafter the customer details and fields created for the campaign will be shared back. If an agent entered value from their conversation, these will be saved beneath the appropriate field header. Administering Avaya Infinity™ Outbound 95

## PDF page 96

Download all data This time we will be reviewing another reporting option to Download all data. Where the previous report only reported on records which have been attempted, this report will return everything. 1. Click on the option to Download all data. 2. You will be prompted to clarify your reporting parameters. Will return all data from the Dataset you selected to run the report. All Campaign Data Will pull all data across all datasets loaded to the campaign. Administering Avaya Infinity™ Outbound 96

## PDF page 97

3. The report will save to your Downloads in the .csv format. 4. The area highlighted in red is the information we are returning. Notably, you will see that records here are also listed on Attempt 0 (not yet attempted) while others have been attempted multiple times depending on their Outcome. Report Header Description Outcome Name The Outcome currently attributed to the Record. This can be set by the Agent or the Dialer. DataSetName The Name allocated to the Data list when it was created. Id The record ID. cs_17_original_id Original Record ID. OutcomeId Each Outcome in each campaign has its own unique ID. The ID of the Outcome is listed here. If you wanted to API an Outcome, you would use the Outcome ID to allocate the record with an Outcome. OutcomeUpdateDateTime The Date and time the record was attributed to the Outcome. This will be the finalisation of the call. CallId This field should be blank. Administering Avaya Infinity™ Outbound 97

## PDF page 98

Report Header Description Where the field is Assigned =1, it means the agent currently has the record open and the call allocated to them. If it is out of hours, then for whatever reason, the agent exited the record without providing an Outcome. TIP: in these instances, use Recycle Assigned Records to release the call from the agent. Assigned This field should be blank. Where the field is Assigned =1, it means the agent currently has the record open and the call allocated to them. If it is out of hours, then for whatever reason, the agent exited the record without providing an Outcome. TIP: in these instances, use Recycle Assigned Records to release the call from the agent. Attempts Our Call attempts begin at 0. Our count for the number of times the customer's record has been attempted. Data list Fields Hereafter the customer details and fields created for the campaign will be shared back. If an agent entered value from their conversation, these will be saved beneath the appropriate field header. Administering Avaya Infinity™ Outbound 98

## PDF page 99

Export using a Data Template The third and final way to export your raw data is by using the Export Data Template to define your reporting parameters. The Data Export Template is used to define which fields you want included in the report. If you needed to report on specific aspects of the data, this would be ideal. Our Export Data Template is used in unison with Data Export. Creating a Data Template 1. At the main menu select Data -> Import & Export . 2. At the All-Campaign drop-down menu choose a campaign then Go > to expose the datasets associated with the campaign. Administering Avaya Infinity™ Outbound 99

## PDF page 100

3. Select the drop-down menu and Export Data Template . 4. Click Add+ to create a new template. Administering Avaya Infinity™ Outbound 100

## PDF page 101

5. Use the Arrows to select the Fields, moving them to the Enabled column that you want included in your templated reports. 6. Click Save to save the changes. Add + more templates and/or edit existing ones. Administering Avaya Infinity™ Outbound 101

## PDF page 102

Using the Data Template for reports 1. At the main menu select Data -> Import & Export . 2. Choose the Campaign you created the Template for then select Go > . Templates are unique to a campaign. 3. Choose Data Export from the drop-down menu. Administering Avaya Infinity™ Outbound 102

## PDF page 103

4. Choose the date parameters for the report. 5. From the Template drop down menu select the appropriate reporting template. 6. Click Export . Exports will typically be saved to your downloads. Administering Avaya Infinity™ Outbound 103

## PDF page 104

Filtering Data Filters If you load all of your data into one Data Set or across multiple datasets and would like to manage the data within to be released to agents in stages, you can use Filters to do so. 1. At the main menu select Data -> Filters . Administering Avaya Infinity™ Outbound 104

## PDF page 105

2. Click Add + to create a new filter. 3. Name your Filter and link it with your Campaign. 4. Either navigate or search for your new filter. 5. Click on the navigation tool to edit the filter parameters. Administering Avaya Infinity™ Outbound 105

## PDF page 106

6. Select from the dropdown the filter way you wish to segment your data. 7. Enter the rule you wish to use to segment the data. See over for more information on Filter Rules. Administering Avaya Infinity™ Outbound 106

## PDF page 107

Administering Avaya Infinity™ Outbound 107

## PDF page 108

Filter Rules Operator: Select the required operator using the drop-down. An operator is used to control the way in which your filter compares data. ● Equal to : Dial only the records where the filter field exactly matches the entered value. ● Not Equal to : Dial only the records where the filter field does NOT match the entered value. ● Contains : The same as 'Equal to' but used when you want to select multiple values. For example, your data may have multiple versions of the same value such as 'WA' and 'Western Australia' and you may want to filter in or out both of those values. Note these values must be encased in single quotes and separated by commas. See the below example. ● Does not Contain : The opposite of 'Contains' and used to filter OUT multiple values. ● Like : Rather than finding exact matches of data the 'Like' operator will search for text within the data but not necessarily all of it. This is useful if you have a lot of similar data. For example, if you set a filter on a field searching the value of 'Sales' then it would match all fields containing that text such as 'Sales Lead', 'Sales Opportunity' and 'Repeat Sales' and so on. ● Is not Like : The reverse of 'Like'. ● Greater or Equal to: Typically used for number type fields containing a numerical value such as the persons age or a sale value. Use this to filter IN values greater than your specified amount. ● Lesser or Equal to : The reverse of 'Greater or Equal to'. Value: Enter the value you are looking to filter either IN or OUT of your data set based on your selected filter field. Administering Avaya Infinity™ Outbound 108

## PDF page 109

8. Enter the value in the third row. 9. Click Add + . 10. Use Test Filter to ensure the Filter Rules are viable and have records which meet the requirements. Administering Avaya Infinity™ Outbound 109

## PDF page 110

If desired, you can add more than one Parameter to your Filter. This will further decrease the number of viable records which meet the filter rules criteria. Choose whether the new parameter will be: AND In addition to the existing parameter OR Alternatively, to the existing parameter Click Add + . Administering Avaya Infinity™ Outbound 110

## PDF page 111

Activating and deactivating Filters This can be done in a few places. ● Under Data -> Filters Administering Avaya Infinity™ Outbound 111

## PDF page 112

● Under Campaigns -> Campaign Manager -> General TAB The Filters configured for the Campaign will become available for selection on the dropdown menu. Administering Avaya Infinity™ Outbound 112

## PDF page 113

● Under Campaigns -> Dropdown Menu -> List Manager Activate and deactivate from the dropdown menu under Select Any Filter . Administering Avaya Infinity™ Outbound 113

## PDF page 114

● Under Campaigns click on the campaign name in blue. Select a Filter from the drop-down menu. Administering Avaya Infinity™ Outbound 114

## PDF page 115

Scheduling Filters If you would like a filter to be activated and de-activated at certain times in the workday, this can be achieved by Scheduling Filters. 1. At the main menu select Data -> Scheduling . 2. Click Add + to create a new schedule. Administering Avaya Infinity™ Outbound 115

## PDF page 116

3. Create your filter schedule. Administering Avaya Infinity™ Outbound 116

## PDF page 117

Internal DNC (Do Not Call) Internal DNC (Do Not Call) The Internal DNC (Do Not Call) stops the dialer from calling any number registered in the DNC Register. Before the dialer begins to dial, it will scan for the number in the DNC before the call progresses to dialing. From the main menu select Data -> Internal DNC . We will explore below: ● The many ways to Add and Remove phone numbers from the Internal Do Not Call Register. ● How you can search and export a file of numbers listed on the DNC. Administering Avaya Infinity™ Outbound 117

## PDF page 118

Uploading a DNC file 1. Click Download DNC Template . 2. The template will typically load to your Downloads. -> Open the file You will notice that your file has the following two headers: Initiative Id The campaign ID. Each campaign has a unique ID or Identifier. For information about how to Identify a Campaign ID, see Identify a campaign ID . Target Number Is the number you no longer wish to call. This should be entered in the following format: Country Code + Number (dropping the leading ‘0’) For example, 61298745566 Administering Avaya Infinity™ Outbound 118

## PDF page 119

Administering Avaya Infinity™ Outbound 119

## PDF page 120

How to Identify a Campaign ID 1. At the main menu select Campaigns . 2. Either search or navigate to your Campaign Name. 3. Hover your cursor over the Campaign Name. In this instance the Campaign ID = 213 Administering Avaya Infinity™ Outbound 120

## PDF page 121

4. Complete the Template and save the document. 5. Click Choose File . 6. Open the saved file. Administering Avaya Infinity™ Outbound 121

## PDF page 122

7. Click Upload . 8. The numbers on file will be added to the list. If you are unable to see the numbers loaded, click on Display All DNC Records to reset the view. Use the Up and Down arrows alongside the Headings to toggle the data in an order that suits you. Administering Avaya Infinity™ Outbound 122

## PDF page 123

Adding a single number to the DNC from the Administrator 1. From the Internal DNC, select Add + to DNC Register. 2. From the drop-down menu, select whether the Do No Call Number to be excluded from All Campaigns or suppressed from a single one. 3. Add the phone number in its dialable format. Country Code + Phone Number (dropping the leading ‘0’) i.e., 61415236985 4. Save your changes. Administering Avaya Infinity™ Outbound 123

## PDF page 124

Export DNC List Exports a file with the current list of numbers in the Internal DNC Register in a .csv format. Typically saved to your downloads. 1. From the Internal DNC select Export all . 2. The export file will typically be deployed to your downloads. 3. The exported file will be presented as a .pdf file in the following format: Note: ● Wherever the Campaign Name and Id are present (Column B & C), the number will be excluded from dialing in the listed campaign only. ● Wherever the Campaign Id and Campaign Name are not listed, the number will be excluded from dialling across the whole system. Administering Avaya Infinity™ Outbound 124

## PDF page 125

Search the DNC for a listed phone number 1. Enter the phone number you wish to search for in the space provided then click Search to activate the lookup. 2. Use the adjacent Controls to either Edit the phone number or delete it individually from the list. 3. To reset the display to once again list all records. Administering Avaya Infinity™ Outbound 125

## PDF page 126

System Queries Data Load History If you want to see when data was loaded either manually or via API, use our Data Load History to query the system. 1. At the main menu select Data -> Data Load History . 2. Using the parameters at the top to query the system for: ● Campaign: One Campaign or All Campaigns. ● The Date Range using the From and To Date. ● Search by Dataset Date or API Date. Administering Avaya Infinity™ Outbound 126

## PDF page 127

3. Use the Up and Down arrows alongside the Headings to toggle the data in an order that suits you. For example, toggle by, Audit Trail The Audit Trail can be used to track and save updates to the Administration. 1. At the main menu select Setup then Audit Trail . Administering Avaya Infinity™ Outbound 127

## PDF page 128

2. Select the specific Campaign from the drop-down list, manage the date range you wish to apply to the search and Go to initiate the search. 3. Use the toggle arrows alongside each Header to sort the information into a workable format for your enquiry. Administering Avaya Infinity™ Outbound 128

## PDF page 129

Agent Callbacks Managing Agent Callbacks Agent Callbacks are set by the individual and only return to the Agent who set them at the scheduled time or as close to it as possible. If an agent is on extended leave or resigns from the organization, you may need a way to redistribute the Agents scheduled callbacks amongst other members of the team. Outstanding Callbacks First is to be aware of the callbacks which have been missed, Outstanding Callbacks will inform you. 1. From the menu, select Campaigns . 2. On the Campaign, select the dropdown menu then choose Outstanding Callbacks . \ Administering Avaya Infinity™ Outbound 129

## PDF page 130

3. Ensure you nominate the searchable window using the From and To Date, then click Search Callback to. 4. Any IDs in blue are clickable, meaning you can access the record directly by clicking on the Blue numerical ID . 5. Use the Outcome field to complete the record if you like. Alternatively, use the Date , Time , and Assign to User fields to re-assign the record to another Agent. Administering Avaya Infinity™ Outbound 130

## PDF page 131

6. Save your changes. You can step through each record listed individually and re-assign them to another Agent. Alternatively, if the list is excessive, you may want to re-assign the records as a bulk action. We will explore this option next. Callback Manager Callback Manager will allow you to distribute all Outstanding Callbacks at the one time. 1. From the main menu, select Data then Callback Manager . Administering Avaya Infinity™ Outbound 131

## PDF page 132

2. Complete the fields using the dropdown: Select User Use the dropdown menu to select the Agent whose Callbacks you wish to re-assign. Select Campaign From the dropdown list, select the Campaign. Assign to User Using the dropdown list nominate the agent who you wish to reassign the callbacks too. Change Callback Date Click in the field and use the calendar to nominate the new callback date. If you set as the current day, wherever the dialer is prioritising Agent Callbacks, these records will be directed to the Agent immediately. Missing Callback Finder If you find that callbacks have gone missing, you can use this tool to search and restore them. Callbacks become missing when callbacks are skipped over by the agent repeatedly. In other words, the callback is not completed nor actioned. 1. Remaining in Data -> Callback Manager -> Missing Callbacks . Select User Use the dropdown menu to select the Agent whose Callbacks you wish to re-assign. Administering Avaya Infinity™ Outbound 132

## PDF page 133

Select Campaign From the dropdown list, select the Campaign. Select Outcome Select the Callback Outcome setting from the drop-down list of options. 2. Where Missing Callbacks are presented, you will have the option to export the list to Excel or Bulk Set the Callbacks. Alternatively, use the Blue Numerical ID to manage the records individually. Administering Avaya Infinity™ Outbound 133

## PDF page 134

Managing Campaigns Activating and Pausing Campaigns Campaigns At the main menu select Campaigns . 1. Within the Operating Hours set on the Campaign use the Controls on the Campaign to manage the operation within a workday. Play or Start the Campaign for all skilled Agents across all datasets. Pause or Stop the Campaign for all skilled agents across all datasets. 2. At a quick glance look at the Status Header to see the Campaign current state. Administering Avaya Infinity™ Outbound 134

## PDF page 135

Activating and Pausing Data Manage your Campaigns by Activating and Pausing Datasets using List Manager. Note: ● You can have any number of Datasets running on a single campaign at the same time. ● When loaded, datasets will load in a Paused state. ● When a Dataset is Paused, all records will cease to be distributed from the Datalist, including Agent Callbacks. List Manager 1. Select Campaigns at the main menu. Administering Avaya Infinity™ Outbound 135

## PDF page 136

2. Choose the dropdown alongside the campaign and select List Manager . 3. Use the Controls to activate and pause the dataset on the Campaign. Play or Start the DataSet on the campaign. Pause or Stop the DataSet on the campaign. 4. At a quick glance look at the Status Header to see the Campaign current state. Administering Avaya Infinity™ Outbound 136

## PDF page 137

Data Import and Export Offers you another place to manage the activation of Data within a Campaign. 1. At the main menu select Data then Import & Export . 2. At the All-Campaigns drop-down menu you can select to see the data for a single Campaign then Go > . 3. Use the controls to Activate and Pause Datasets. Administering Avaya Infinity™ Outbound 137

## PDF page 138

Play or Start the DataSet on the campaign. Pause or Stop the DataSet on the campaign. Administering Avaya Infinity™ Outbound 138

## PDF page 139

Managing your Desktop Hiding Campaigns Why would you hide a Campaign? As you use the platform, your campaigns grow. If you are finding your desktop has become cluttered with Campaigns. You will need to keep the campaign if you wish to include it in your reporting, but you don’t have to include it in your reporting. It just needs to remain in the system. In these circumstances we suggest that any Campaigns you are not actively using but want to include in reports you use the following function to hide them. You can hide and unhide Campaigns at will. A campaign can be unhidden and re-used if required. Campaign display 1. At the main menu, select Setup -> Campaign Settings . 2. Select the Campaign Settings TAB. Administering Avaya Infinity™ Outbound 139

## PDF page 140

3. Use the arrows to switch Campaign from Visible -> Hidden Campaigns. Administering Avaya Infinity™ Outbound 140

## PDF page 141

You can toggle Campaigns between hidden and unhidden at will. Hiding Datasets In addition to the growing number of Campaigns there can also be an increasing number of Datasets depending upon how you use the system. Similar to Campaigns, if you delete the dataset then may no longer include that data in reports. Hiding Datasets provides the opportunity to include the results in reports while not having to see them. Data Import and Export Here you can hide datasets singly. Administering Avaya Infinity™ Outbound 141

## PDF page 142

1. Select Data -> then Import & Export . 2. Alongside the Dataset you no longer wish to see, click on the Hide feature under Controls. 3. Any dataset hidden will reflect the new status once Hidden under Active. Administering Avaya Infinity™ Outbound 142

## PDF page 143

Bulk Hiding Datasets You can hide single or multiple datasets using List Manager. 1. At the main menu, select Campaigns . Administering Avaya Infinity™ Outbound 143

## PDF page 144

2. Adjacent to your campaign, select the dropdown menu then List Manager . 3. Place a tick alongside any Datasets you want to hide . 4. From the Bulk Actions dropdown menu, select Bulk Hide then . 5. You will be prompted to affirm your selection. Administering Avaya Infinity™ Outbound 144

## PDF page 145

Limiting an Administrator’s view Security Groups You will be prompted to affirm your selectionSecurity Groups limit what the Administrator can see on their Admin view. For example, you could limit a Contact Centre team leader to only see the Campaigns they are responsible for using Security Groups. 1. At the main menu select Users & Groups . Administering Avaya Infinity™ Outbound 145

## PDF page 146

2. Scroll down the page to Security Groups. 3. Click Add + to create a new Security Group. 4. Name the New Security Group. Administering Avaya Infinity™ Outbound 146

## PDF page 147

5. Using the arrows push settings from Visible to Hidden as required. Administering Avaya Infinity™ Outbound 147

## PDF page 148

6. Once you are finished, save your changes. 7. Scroll up the page to Users. 8. Search for the User you wish to assign the Security Group to. Administering Avaya Infinity™ Outbound 148

## PDF page 149

9. Click on the corresponding Edit Tool. 10. Under User Groups , this person must be a member of the Default User Group . 11. Using Security Groups , select from the drop-down list. Administering Avaya Infinity™ Outbound 149

## PDF page 150

12. Save your changes. When the person next logs in, their view will be restricted to only the settings you have permitted by making them visible. Administering Avaya Infinity™ Outbound 150

## PDF page 151

Reporting using Campaign Groups Manage Campaign Groups Campaign Groups Use Campaign Groups if you would like to report on two or more Campaigns as a collective. This feature will save you time. You can customize the report by creating Templates and can export reports to Excel or pdf files. You can even set them up to be delivered into a recipient's email overnight at selected intervals. 1. At the main menu select Campaigns. 2. Select Manage Campaign Groups. 3. Click Add + to create a new campaign group. Administering Avaya Infinity™ Outbound 151

## PDF page 152

4. Name the group. You can ignore the Security Group. 5. Click Create. 6. Click on Manage Campaign Groups to access your newly created Groups. Administering Avaya Infinity™ Outbound 152

## PDF page 153

Scheduling Reports Schedule Email Reports 1. At the main menu select Data -> Import & Export . 2. Select from the All Campaign you want to schedule reporting for then Go > . 3. If you want reporting to be set on only one dataset, then select the corresponding drop-down, if you want reporting set up on the Campaign, select any dataset. Administering Avaya Infinity™ Outbound 153

## PDF page 154

4. Complete the report configuration using the below to format the result. ‘ Administering Avaya Infinity™ Outbound 154

## PDF page 155

Export Templates Report Type Standard report will provide a single line entry for the record with the latest Outcome provided. All-Attempts report will have multiple line entries for each record. Each attempt will be provided as a separate line entry with the outcome for each provided. Export Filters Outcome: Using the dropdown list choose one or multiple outcomes to be included on the report. If you want all Outcomes included, leave the selection blank. Agent: If you only wanted the report to include certain agents, you can select them from those skilled to the campaign. Leave blank to include all agents. Duration Duration: Depending upon the frequency you wish to receive the reports, choose from the drop-down list. Generally, you will receive an email overnight to the inbox selected at the frequency nominated. Export Type Administering Avaya Infinity™ Outbound 155

## PDF page 156

Selected Datasets will only provide reporting on the dataset you initially selected when choosing Schedule Email. Therefore, each time you added a new dataset, you would need to schedule a new Email Report. All Campaign Datasets both past, present and future ones added in time will be included in this report. The Duration will throttle the scope of the report. Export template Export template: if you have configured a template select from the list. Or leave it blank for all fields to be included. Templates only report on nominated fields. Email Email: enter one or multiple email addresses. Place a comma ‘,’ between multiple email recipients. Schedule List Submitting the scheduled email will insert an entry into the Schedule List. Governing the reporting time Time Zone 1. Under Setup on the main menu -> Campaign Settings . Administering Avaya Infinity™ Outbound 156

## PDF page 157

2. Navigate to the Time Zone tab. 3. Whatever time zone is nominated here will determine the time the reports are reflected in. Administering Avaya Infinity™ Outbound 157

## PDF page 158

Monitoring Campaigns in the Live Environment Dashboards 1. At the main menu select Dashboards -> Outbound . 2. Click to Expand+ to view the Agent Dashboard . Agent Dashboards The Agent Dashboard is used to monitor the agent’s calling activity. Administering Avaya Infinity™ Outbound 158

## PDF page 159

The dashboard is colour coded so at a glance; you can easily see the different work states for each agent. Status Explanation Paused The total number of Agents who are logged into the system and have selected Pause as they are not available to take calls at this current time. A Pause reason may have been selected. Available The total number of Agents who are in an Available state and are ready to make/take a call. Previewing The total number of Agents who have a record on their screen but have not yet dialled the record. Dialing The total number of Agents for whom the dialer is actively calling leads. Talking The total number of Agents on Campaign led conversations. Wrapping The figure displayed here is the total number of Agents finalising their last call. Wrap mode is the status activated after the customer has hung up the call, and before the agent selects their next call status, whether that be Available, Pause or Logout. They are in between their last phone call and their next status. Administering Avaya Infinity™ Outbound 159

## PDF page 160

A closer look and description of the table above. Heading Description Name This is displaying the logged in name the agent used to access the system. This is drawn from the details on the Agent's USER profile. Status Here will be displayed one of the 6 dialling modes listed above on the Agent Dashboard Dials: Paused, Available, Previewing, Dialing, Talking, Wrapping. Once an agent logs out of the system their Agent will be removed from the dashboard until they log in the next time. Time Reflects the amount of time the Agent has spent in the displayed Status. As is reflected above, the timer will continue to count until the Agent either chooses a new status or the dialer cycles through to the next stage of calling i.e., Dialing -> Talking. Campaign Reflects the Campaign the Agent is currently skilled to and taking/making calls for. Outbound Calls 1. Click Expand + to see the Outbound Calls Dashboard. Administering Avaya Infinity™ Outbound 160

## PDF page 161

2. Ensure your Auto Refresh is switched On to receive progressive updates automatically. The outbound calls dashboard shows the available data in each of the campaigns in real time. When you drill into a campaign specific dashboard you will see the detail of the lists together with the number of calls made today, yesterday, and last week. The most important fields to look at in the campaign specific dashboards are the available ‘Today’, ‘Now’ and ‘Fresh’ records. This lets you know how much data you have available in the list to dial for the day. A look at the meaning behind the headings: Heading Description Name Name of the Outbound Campaign. Administering Avaya Infinity™ Outbound 161

## PDF page 162

Heading Description Status There are two representations here: 1. Active Campaigns are indicated. If there is an Active Filter, the filter name is listed here. Total Is the total number of ACTIVE data records across the Campaign. Available The total number of records which are still active and wanting to be called. This number will not include completed records. % Available Available / Total = % % Complete Completed / Total = % Available Today All records which are still Available to be called during that day. Depending upon how you have configured your recall rules a record may not be available to be called now but will become available in a few hours. This record will be reflected in the Available Today but may not yet be ready for ‘Available Now’. Available Now Records which are available to be called at this minute. Fresh Records which have not yet been attempted. Contacted Contacted calls would have already been dispositioned. Contact is determined according to the Group Outcome Settings and those Outcomes which are deemed as ‘Is Contact’ will be reflected here. Completed Likewise, completion is determined by the Group Outcome Setting and the Outcomes considered as ‘Is Complete’. Therefor any calls dispositioned with an ‘Is Complete’ check box, will be reflected here. Callbacks Callbacks are ‘Agent Callbacks’ set by the Agent to re-try contact at a date and time determined with the customer. How the Outbound Dashboard relates to your Campaign settings ‘Today’ and ‘Now’ records reflect your Dialer Recall Rule Settings, for example, a record may not be available to be called NOW but it may become available during the course of the day in accordance with the recall rule time stamp to re-attempt the record. Fresh records have not yet been attempted. For Example, A record is called for the first time, and the call Outcome is No Answer. In accordance with the No Answer rules below that record will be time stamped to be re- attempted in 4 hours. Administering Avaya Infinity™ Outbound 162

## PDF page 163

Campaigns -> Campaign Editor -> Dialer TAB. Administering Avaya Infinity™ Outbound 163

## PDF page 164

Administering Avaya Infinity™ Outbound 164
