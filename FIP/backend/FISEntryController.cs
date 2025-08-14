using IDA.Models;
using IDA.Models.ViewModel;
using IDA.Services;
using IDA.ViewModels;
using Microsoft.Ajax.Utilities;
using Microsoft.Owin.BuilderProperties;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using PdfSharp.Pdf.Content.Objects;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Data.SqlClient;
using System.Dynamic;
using System.Globalization;
using System.Linq;
using System.Net.Http;
using System.Reflection;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web;
using System.Web.Helpers;
using System.Web.Mvc;
using System.Web.Script.Serialization;
using System.Web.UI.WebControls;
using System.Xml.Linq;
using TheArtOfDev.HtmlRenderer.Core;
using static System.Windows.Forms.AxHost;

namespace IDA.Controllers
{
    // Requires authentication for accessing actions in this controller
    [Authorize]
    public class FASEntryController : Controller
    {
        // Declare a dynamic object to hold FAS tables data
        private dynamic fasTables = new ExpandoObject();

        // Retrieve the base API URI from configuration settings
        private string baseAPIUri = ConfigurationManager.AppSettings["ida:BaseAPIUri"];

        // GET: FASEntry
        public ActionResult Index()
        {
            try
            {
                // Instantiate FASEntryService
                FASEntryService fasService = new FASEntryService();

                // Get service types and store them in ViewBag for later use in the view
                ViewBag.ServiceType = fasService.getServiceTypes();
            }
            catch (Exception ex)
            {
                // Log any exceptions that occur
                Logger.LogException(ex);
                Logger.LogMessage("FAS Entry (Index - GET) Error : " + ex.Message);
            }
            finally
            {
                // Nothing to be done finally
            }

            // Redirect to the ScreenMenu action in the Home controller
            return RedirectToAction("ScreenMenu", "Home");
        }

        [HttpPost]
        public ActionResult Index(ScreenSelectionViewModel data)
        {

            bool errExist = false;

            // Instantiate fasQueueService
            FASQueueServices fasQueueService = new FASQueueServices();

            // Declare a dynamic object to hold FAS data
            dynamic fasData = new ExpandoObject();

            // Update application variable with current screen information to the Roles
            var roles = System.Web.HttpContext.Current.Application["_UserRoles"].ToString();

            List<string> userRoles = roles.Split(',').ToList();
            //Assinging a empty String to the EDIT Fas and Edit Ipo
            var MultiplesFAS = "";

            //Assinging Value to the EDitFas if the condition meets
            if (userRoles.Contains("Multiples FAS") == true)
            {
                MultiplesFAS = "Multiples FAS";
            }

            ViewBag.MultiplesFAS = MultiplesFAS;

            try
            {
                // Check if ModelState is Valid
                if (!ModelState.IsValid)
                {
                    ScreenSelectionViewModel screenData = new ScreenSelectionViewModel();
                    // Instantiate FASEntryService
                    FASEntryService fasService = new FASEntryService();

                    // Update ViewBag properties
                    ViewBag.ServiceType = fasService.getServiceTypes();
                    ViewBag.RecordType = fasService.getRecordTypes("");

                    //Returns a View
                    return View("../Home/ScreenMenu", data);
                }
                else
                {
                    // Instantiate FASEntryService
                    FASEntryService fasEntryService = new FASEntryService();

                    // Assign the ServiceType and RecordType values from the data object to nullable short variables
                    short? serviceType = short.Parse(data.ServiceType);
                    short? recordType = short.Parse(data.RecordType);

                    //  fetch screen information based on serviceType and recordType
                    ScreenInfo screenInfo = fasEntryService.GetScreenInfo(serviceType, recordType);

                    if (screenInfo.ScreenAbbreviation != null)
                    {
                        // Update application variable with current screen information
                        System.Web.HttpContext.Current.Application["CurrentScreen"] = screenInfo.ScreenAbbreviation + " - " + screenInfo.RecordTypeDescription;

                        // Fill the ViewBag with screen information obtained from the FillViewBag method.
                        FillViewBag(screenInfo);
                    }
                    else
                        errExist = true;

                    // Set the ServiceType and RecordType properties of fasData.
                    fasData.ServiceType = serviceType;
                    fasData.RecordType = recordType;

                    // Set the RecordNum property of fasData to 0.
                    fasData.RecordNum = 0;

                }
            }

            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "ReleasedCardController, Method : ViewCard, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // Log the exception
                Logger.LogException(ex);
                Logger.LogMessage("FAS Entry (Index - POST) Error : " + ex.Message);
                if (ex.Message.Contains("One or more errors occurred."))
                {
                    errExist = true;
                }
            }
            // Instantiate a JavaScriptSerializer object to serialize
            var serializer = new JavaScriptSerializer();

            // Serialize the fasData object into JSON format
            var JsonData = JsonConvert.SerializeObject(fasData); //serializer.Serialize(fasData);

            // Parse the JSON string representation of fasData into a dynamic object
            dynamic newData = JObject.Parse(JsonData);

            if (errExist)
            {
                return RedirectToAction("Error", "Home");
            }
            else
            {
                return View(newData);
            }

        }

        public void FillViewBag(ScreenInfo screenInfo)
        {
            try
            {
                // Update session variables with screen information
                Session["ServiceType"] = screenInfo.ServiceType; //"CB"; // 
                Session["RecordType"] = screenInfo.ScreenAbbreviation;

                // Assign the ViewBag properties for use in the view.
                ViewBag.ServiceType = screenInfo.ServiceType; //"CB"; // 
                ViewBag.RecordType = screenInfo.RecordType;
                ViewBag.RecordTypeDescription = screenInfo.RecordTypeDescription;
                ViewBag.EntryType = screenInfo.EntryType;
                ViewBag.SaveToQueueStatus = screenInfo.SaveToQueueStatus;
                ViewBag.ProofReadingStatus = screenInfo.ProofReadingStatus;
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : FillViewBag, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "Usermanagementcontroller , Method : FillViewBag, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }

        [HttpPost]
        public JsonResult SaveFASEntry(string json)
        {
            try
            {
                // Instantiate a service to handle operations related to FASentryService .
                FASEntryService entryService = new FASEntryService();

                // Extract information about the currently logged-in user.
                ClaimsIdentity user = (ClaimsIdentity)User.Identity;

                // Save the  feedback JSON to the entryService
                string recordId = entryService.SaveDataEntry(json, user);

                //return View("Index", data);
                return Json(recordId, JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : SaveFASEntry, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                //Logger.LogException(ex);
                //Logger.LogMessage("FAS Entry (Index - POST) Error : ");
                // If any other exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : SaveFASEntry, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }

        public async Task<JsonResult> RenderSection(string name)
        {
            try
            {
                // Instantiate the FASEntryService
                FASEntryService fasEntryService = new FASEntryService();

                // Retrieve the section list asynchronously based on the screen name
                var sectionList = await fasEntryService.GetSectionListByScreen(name);

                // Filter the section list to include only sections with a sort order between 1 and 55
                var filteredSectionList = sectionList.Where(x => x.SortOrder > 1 && x.SortOrder < 55);

                // Return the filtered section list as a JSON result
                return Json(filteredSectionList, JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderSection, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderSection, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }


        public async Task<JsonResult> RenderScreen(string name)
        {
            try
            {
                // Initialize a list to store the results of RetrieveFormFieldsListResult.
                List<RetrieveFormFieldsListResult> FieldsList = new List<RetrieveFormFieldsListResult>();

                // Instantiate the FASEntryService
                FASEntryService fasEntryService = new FASEntryService();

                // Call the fasEntryService's GetRetrieveFieldsList method to renderScreen by its parameter Screen Name
                FieldsList = await fasEntryService.GetRetrieveFieldsList(name);// Task.Run(async () => await fasEntryService.GetRetrieveFieldsList(name)).Result;

                // Return the Fields list as a JSON result
                return Json(FieldsList, JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderScreen, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderScreen, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }

        public async Task<JsonResult> RenderPseudoFields(string name)
        {
            try
            {
                // Initialize a list to store the results of RetrieveFormFieldsListResult.
                List<RetrieveFormFieldsListResult> FieldsList = new List<RetrieveFormFieldsListResult>();

                // Instantiate a service to handle operations related to fasEntryService .
                FASEntryService fasEntryService = new FASEntryService();

                // Call the fasEntryService's GetRetrieveFieldsList method to renderScreen by its parameter Screen Name
                FieldsList = await fasEntryService.GetRetrieveFieldsList(name);// Task.Run(async () => await fasEntryService.GetRetrieveFieldsList(name)).Result;

                // Return JSON containing FieldsList items with FieldType Not equals to "Table" and "Ntable"
                return Json(FieldsList.Where(x => x.PseudoFields == 1), JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderPseudoFields, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "Usermanagementcontroller , Method : RenderPseudoFields, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }

        public async Task<JsonResult> RetrieveFiiTicklerFields(string name)
        {
            try
            {
                // Initialize a list to store the results of RetrieveFormFieldsListResult.
                List<RetrieveFormFieldsListResult> FieldsList = new List<RetrieveFormFieldsListResult>();

                // Instantiate a service to handle operations related to fasEntryService .
                FASEntryService fasEntryService = new FASEntryService();

                // Call the fasEntryService's GetRetrieveFieldsList method to Retrieve Tickler Fields by its parameter Screen Name
                FieldsList = await fasEntryService.GetRetrieveFieldsList(name);

                // Return JSON containing FieldsList items with FieldName containing "FiiTickler"
                return Json(FieldsList.Where(x => x.FieldName.Contains("FiiTickler") == true), JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RetrieveFiiTicklerFields, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "Usermanagementcontroller , Method : RetrieveFiiTicklerFields, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }

        public async Task<JsonResult> RetrieveDeciFields(string name)
        {
            // Initialize a list to store the results of ErrorCodeMessagesResult.
            List<ErrorCodeMessagesResult> FieldsList = new List<ErrorCodeMessagesResult>();

            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Call the fasEntryService's GetErrorCodeMessage method retrieve Deci Fields with the provided Screen Name
            FieldsList = await fasEntryService.GetErrorCodeMessage(name);

            // Filter FieldsList to exclude items where Condition contains "WebGrid"
            FieldsList = FieldsList.Where(x => x.Condition.Contains("WebGrid") != true).ToList();

            // Return Sorted JSON containing FieldsList items with ConditionName "IsDeciInvalid" & "IsDateValid"
            return Json(FieldsList.Where(x => x.ConditionName == "IsDeciInvalid" || x.ConditionName == "IsDateValid").OrderBy(x => x.SectionNum).ThenBy(x => x.FieldOrder), JsonRequestBehavior.AllowGet);

            //return Json(FieldsList.Where(x => x.ConditionName == "IsDeciInvalid"), JsonRequestBehavior.AllowGet);
        }

        public async Task<JsonResult> RenderErrorMessage(string name)
        {
            try
            {
                // Initialize a list to store the results of ErrorCodeMessagesResult.
                List<ErrorCodeMessagesResult> FieldsList = new List<ErrorCodeMessagesResult>();

                // Instantiate a service to handle operations related to fasEntryService .
                FASEntryService fasEntryService = new FASEntryService();

                // Call the fasEntryService's GetErrorCodeMessage method Render Error Messages with the provided Screen Name
                FieldsList = await fasEntryService.GetErrorCodeMessage(name);

                //Retrieve items from FieldsList where Condition contains "WebGrid"
                FieldsList = FieldsList.Where(x => x.Condition.Contains("WebGrid") != true).ToList();

                // Return JSON response with FieldsList sorted by SectionNum and then by FieldOrder
                return Json(FieldsList.OrderBy(x => x.SectionNum).ThenBy(x => x.FieldOrder), JsonRequestBehavior.AllowGet);
            }
            catch (SqlException ex)
            {
                // If an SQL exception occurs, a custom error message will be thrown.
                string message = "FasEntryController , Method : RenderErrorMessage, SqlException" + " " + ex.Message;
                throw new Exception(message);
            }
            catch (Exception ex)
            {
                // If any other exception occurs, a custom error message will be thrown.
                string message = "Usermanagementcontroller , Method : RenderErrorMessage, Exception" + " " + ex.Message;
                throw new Exception(message);
            }
        }


        public async Task<JsonResult> FillRecordType(string recordType)
        {
            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Initialize a list to store the results of RetrieveDropdownListResult.
            List<RetrieveDropdownListResult> dropdownList = new List<RetrieveDropdownListResult>();

            // Call the fasEntry service's GetErrorCodeMessage method to render FII Tickler  error message with the provided Screen Name
            dropdownList = await fasEntryService.GetDropdownValues(recordType);

            // Return the dropdownList list as a JSON result
            return Json(dropdownList, JsonRequestBehavior.AllowGet);
        }

        public async Task<JsonResult> FillDropDown(string FID)
        {
            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Initialize a list to store the results of RetrieveDropdownListResult.
            List<RetrieveDropdownListResult> dropdownList = new List<RetrieveDropdownListResult>();

            // Call the fasEntry service's GetDropdownValues method to Fill DropDown with the provided FID
            dropdownList = await fasEntryService.GetDropdownValues(FID);

            // Return the dropdownList list as a JSON result
            return Json(dropdownList, JsonRequestBehavior.AllowGet);
        }

        public async Task<JsonResult> CheckReferCardNumber(string refCardNum, string cardnum)
        {
            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Initialize CardNumberInfo with default values
            CheckReferCardNumber_Result CardNumberInfo = new CheckReferCardNumber_Result();

            // Call the fasEntry service's CheckReferCardNumber method to Check Refer Card Number  with the provided refCardNum and cardnum
            CardNumberInfo = await fasEntryService.CheckReferCardNumber(refCardNum, cardnum);

            // Return the CardNumberInfo list as a JSON result
            return Json(CardNumberInfo, JsonRequestBehavior.AllowGet);
        }

        public async Task<JsonResult> GetSearchResults(string DbField, string input)
        {
            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Initialize a list to store the results of GetSearchResultsResult.
            List<GetSearchResultsResult> SearchResult = new List<GetSearchResultsResult>();

            // Call the fasEntry service's CheckReferCardNumber method to Get Search Results  with the provided DbField and input
            SearchResult = await fasEntryService.GetSearchResults(DbField, input);

            // Return the SearchResult list as a JSON result
            return Json(SearchResult, JsonRequestBehavior.AllowGet);
        }

        [HttpGet]
        public JsonResult GetUserById(int UserId)
        {
            // Instantiate a service to handle operations related to fasUserService .
            UserService fasUserService = new UserService();

            // Retrieve user information asynchronously based on the user ID
            var value = Task.Run(async () => await fasUserService.GetUserById(UserId)).Result;

            // Combine user's last name and first name to form the user name
            string userName = value.LastName + " " + value.FirstName;

            // Return the userName list as a JSON result
            return Json(userName, JsonRequestBehavior.AllowGet);
        }



        [HttpGet]
        public ActionResult EditCard(int Id)
        {
            // Instantiate a service to handle operations related to fasQueueService .
            FASQueueServices fasQueueService = new FASQueueServices();

            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            //DynamicFormViewModel fasEntryData = new DynamicFormViewModel();

            // Declare a dynamic object to hold FAS data
            dynamic fasEntryData = new ExpandoObject(); //new DynamicFormViewModel();

            // Retrieve fasQueueService information asynchronously based on the user ID
            var result = Task.Run(async () => await fasQueueService.GetFASQueueRecord(Id)).Result;

            // Convert result object to string
            var strResult = result.ToString();

            // Parse the JSON string into a JObject
            dynamic data = JObject.Parse(strResult);

            // Retrieve the CommentText property from the data object
            string commentText = data.CommentText;

            // Reverse the content of the comment text using the ReverseComment method
            data.CommentText = fasEntryService.ReverseComment(commentText);

            // Assign the ServiceType and RecordType values from the data object to nullable short variables
            short? serviceType = data.ServiceType;
            short? recordType = data.RecordType;

            // Execute a Task asynchronously  to fetch ScreenInformation by GetScreenName with the provided Parameters.
            var screenInfo = Task.Run(async () => await fasEntryService.GetScreenName(serviceType, recordType)).Result;

            // Check if screenInfo is not null
            if (screenInfo != null)
            {
                // Update application variable with current screen information
                System.Web.HttpContext.Current.Application["CurrentScreen"] = screenInfo.ScreenType + " - " + screenInfo.RecordType;

                // Update session variables with screen information
                Session["ServiceType"] = screenInfo.ScreenType.Substring(0, 2);
                Session["RecordType"] = screenInfo.ScreenType;

                // Update ViewBag properties
                ViewBag.EntryType = (screenInfo.ScreenType.Substring(0, 2) == "IP" ? "IPO" : "FAS");
                ViewBag.ServiceType = screenInfo.ScreenType.Substring(0, 2);
                ViewBag.RecordType = screenInfo.ScreenType.Substring(2);
            }
            // Asynchronously fetches the card status by executing the Task returned by GetListByParent with the provided value "Card Status".
            var cardStatusTask = Task.Run(async () => await fasEntryService.GetListByParent("Card Status"));

            // Update application variable with current screen information to the Roles
            var roles = System.Web.HttpContext.Current.Application["_UserRoles"].ToString();

            List<string> userRoles = roles.Split(',').ToList();
            //Assinging a empty String to the EDIT Fas and Edit Ipo
            var MultiplesFAS = "";

            //Assinging Value to the EDitFas if the condition meets
            if (userRoles.Contains("Multiples FAS ") == true)
            {
                MultiplesFAS = "Multiples FAS";
            }

            ViewBag.MultiplesFAS = MultiplesFAS;

            // Get the result of the asynchronous task.
            var cardStatus = cardStatusTask.Result;

            // Set ViewBag properties based on card status descriptions.
            ViewBag.SaveToQueueStatus = cardStatus.FirstOrDefault(x => x.Description == "In Progress").DataVal;
            ViewBag.ProofReadingStatus = cardStatus.FirstOrDefault(x => x.Description == "Proofreading").DataVal;

            // Return the "Index" view with the provided data.
            return View("Index", data);

        }


        [HttpGet]
        public JsonResult GetFieldDescription(string FID)
        {
            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            List<RetrieveLabelByIDACResult> FieldList;

            // Retrieve fasEntryService information asynchronously based on the  FID
            FieldList = Task.Run(async () => await fasEntryService.GetFieldDescription(FID)).Result; // fasEntryService.GetFieldDescription(FID).Result;

            // Return the value as a JSON result
            return Json(FieldList, JsonRequestBehavior.AllowGet);
        }
        

        [HttpGet]
        public async Task<JsonResult> RetrieveDropdownListByIdac(string IDAC)
        {

            // Initialize a list to store the results of RetrieveFormFieldsListResult.
            List<RetrieveDropdownListResult> FieldsList = new List<RetrieveDropdownListResult>();

            // Instantiate a service to handle operations related to fasEntryService .
            FASEntryService fasEntryService = new FASEntryService();

            // Call the fasEntryService's RetrieveDropdownListByIdac method to Retrieve DropDown List BY IDAC based on the paramter IDAC 
            FieldsList = await fasEntryService.RetrieveDropdownListByIdac(IDAC, string.Empty);

            // Return the FieldsList list as a JSON result
            return Json(FieldsList, JsonRequestBehavior.AllowGet);
        }

        

    }
}