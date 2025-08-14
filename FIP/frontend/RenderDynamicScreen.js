

$(document).ready(function () {
    $(this).scrollTop(0);

});

var baseURL = $("#hdnFIIBaseUrl").val();
var activeCardStatus = $("#hdnCardStatus").val();
var recordType = $("#hdnRecordType").val();
var addRowClicked = false;
function btnCancel() {
    window.history.back();
}

//exports.tab = function (identifier) { 
//    browser.driver.actions().sendKeys(protractor.Key.TAB).perform().then(function () {
//        browser.driver.switchTo().activeElement().getAttribute('id').then(function (id) {
//            if (identifier === id) {
//                console.log('found ' + id);
//            } else {
//                console.log('looking for ' + identifier);
//                exports.tab(identifier);
//            }
//        });
//    });
//};
//var selectDate = $("#selectDateType");

$.get(baseURL + "FASEntry/RenderSection", { name: recordType }, function (data) {

    var sectionDesc = ""; // '<div class="accordion" id="accordionPanels">';

    $.each(data, function (section) {
        var sectionName = data[section].DispCode;
        if (data[section].SortOrder == 50 /*|| data[section].SortOrder == 54*/) {
            sectionDesc += '<div class="accordion-item">' +
                '<h2 class="accordion-header" id="panelsStayOpen-heading' + data[section].DataVal + '">' +
                '<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#panelsStayOpen-collapse' +
                data[section].DataVal + '" aria-expanded="true" aria-controls="panelsStayOpen-collapse' + data[section].DataVal + '">' +
                data[section].Description +
                '</button>' +
                '</h2>' +
                '<div id="panelsStayOpen-collapse' + data[section].DataVal + '" class="accordion-collapse collapse show" aria-labelledby="panelsStayOpen-heading' + data[section].DataVal + '">' +
                '<div class="accordion-body">' +
                '<div class="row">' +
                '<div class="border border-primary px-1 my-1">' +
                '<div class="col-md-12 banner">' +
                '<label for="inputST" class="form-label">' + data[section].Description + ':</label>' +
                '</div>' +
                '<div id="Div' + data[section].SortOrder + '">' +
                '<div id="div' + data[section].Description + '" style="min-height:100px;"></div>' +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>';
        } else {

            sectionDesc += '<div class="accordion-item">' +
                '<h2 class="accordion-header" id="panelsStayOpen-heading' + data[section].DataVal + '">' +
                '<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#panelsStayOpen-collapse' +
                data[section].DataVal + '" aria-expanded="true" aria-controls="panelsStayOpen-collapse' + data[section].DataVal + '">' +
                data[section].Description +
                '</button>' +
                '</h2>' +
                '<div id="panelsStayOpen-collapse' + data[section].DataVal + '" class="accordion-collapse collapse show" aria-labelledby="panelsStayOpen-heading' + data[section].DataVal + '">' +
                '<div class="accordion-body">' +
                '<div id="Div' + data[section].SortOrder + '">' +
                '</div>' +
                '</div>' +
                '</div>' +
                '</div>';

        }
    });

    var accordion = $("#accordionPanels"); // document.getElementById("divAccordion");
    accordion.append(sectionDesc);

    RenderScreenDynamically();
});


function fillPlaceOfIncorporation(countryId, placeId) {
    $.ajax({
        type: "GET",
        url: baseURL + "Settings/GetDropDownListResultBySettingID",
        data: { "DataVal": countryId },
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        async: false,
        success: function (data) {
            $.each(data, function (i, item) {
                $('#PlaceOfIncorporation').append($('<option>', {
                    value: item.DataVal,
                    text: item.DispCode + ': ' + item.DispVal,
                    selected: (item.DataVal == placeId ? true : false)
                }));
            });
        }
    });
}

function RenderScreenDynamically() {
    $.get(baseURL + "FASEntry/RenderScreen", { name: recordType }, function (data) {
        $.each(data, function (section) {
            var sectionName = data[section].SectionId;
            if (data[section].ParentFID == null) {
                CreateDynamicField(data[section], sectionName);
            } else {
                CreateGroupField(data[section], sectionName);
            }
        });

        SelectServiceType();

        var fieldName = "CountryOfIncorporation";
        var countryId = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
        fieldName = "PlaceOfIncorporation";
        var PlaceId = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
        if (countryId > 0 && PlaceId > 0)
            fillPlaceOfIncorporation(countryId, PlaceId);

        fixDefaultValue();
        LoadDynamicValidation();
        //LoadDynamicQueueValidation();
        ValidateTable();
        ValidateRowEditTable();
        ValidateSubTable();
        ValidateRowEditSubTable();

        $('.dateclass').datepicker({
            format: 'mm-dd-yyyy', //dd/mm/yyyy
            //startDate: '01-01-1500',
            todayHighlight: true,
            //todayhighlight: 'TRUE',
            autoclose: true,
            updateViewDate: true,
            container: 'body'

        });

    });
}

function updateSelectedOption(dropdown, selectedIndex) {
    const dropdownData = document.getElementById(dropdown);
    const options = dropdownData.querySelectorAll('option');

    options.forEach(option => option.removeAttribute('selected'));

    if (selectedIndex > 0)
        options[selectedIndex].setAttribute('selected', 'selected');
}

function ValidateDropdownKeydown(event, e) {
    var dropdownList = $("#" + e.name);
    //alert(event.key);
    var dropdownName = e.name;
    var selectedIndex = e.selectedIndex; //dropdownList[0].selectedIndex;
    if (event.key === 'ArrowUp') {
        event.preventDefault(); // Prevent default arrow key behavior
        selectedIndex = Math.min(dropdownList.children('option').length - 1, selectedIndex - 1); // Move down in the list
        updateSelectedOption(dropdownName, selectedIndex);
    } else if (event.key === 'ArrowDown') {
        event.preventDefault(); // Prevent default arrow key behavior
        selectedIndex = Math.min(dropdownList.children('option').length - 1, selectedIndex + 1); // Move down in the list
        updateSelectedOption(dropdownName, selectedIndex);
    } else if (event.key === 'ArrowRight') {
        event.preventDefault(); // Prevent default arrow key behavior
        selectedIndex = Math.min(dropdownList.children('option').length - 1, selectedIndex + 1); // Move down in the list
        updateSelectedOption(dropdownName, selectedIndex);
    } else if (event.key === 'ArrowLeft') {
        event.preventDefault(); // Prevent default arrow key behavior
        selectedIndex = Math.min(dropdownList.children('option').length - 1, selectedIndex - 1); // Move down in the list
        updateSelectedOption(dropdownName, selectedIndex);
    } else if (event.key === 'Enter' || event.key === 'Tab') {
        // Implement any action you want when the 'Enter' key is pressed
        //console.log('Option selected:', dropdown.options[selectedIndex].value);
        dropdownList.trigger('change');
    }
}

function handlePaste(event, maxLength) {
    event.preventDefault();

    // Get the pasted text
    let pastedText = (event.clipboardData || window.clipboardData).getData('text');

    // Remove non-numeric characters
    let numericValue = pastedText.replace(/[^0-9]/gm, '');

    // Truncate pasted text to maxlength
    let truncatedText = numericValue.substring(0, maxLength);

    // Update the input field with numeric value only
    document.getElementById(event.target.id).value = truncatedText;
}

function PreventingTabs(event) {
    event.preventDefault();

    // Get the pasted text
    let pastedText = (event.clipboardData || window.clipboardData).getData('text');

    // Remove tabs with single space
    let cleanedText = pastedText.replace(/\t/gm, ' ');

    // Get the cursor position within the input field
    let cursorPosition = event.target.selectionStart;
    let cursorEndPosition = event.target.selectionEnd;

    // Get the existing text in the input field
    let existingText = event.target.value;

    // Replace the selected text with the pasted text
    let newText = existingText.substring(0, cursorPosition) + cleanedText + existingText.substring(cursorEndPosition);

    // Update the input field with the new text
    event.target.value = newText;

    // Set the cursor position after the pasted text
    let newCursorPosition = cursorPosition + cleanedText.length;
    event.target.setSelectionRange(newCursorPosition, newCursorPosition);
}

function SelectServiceType() {
    var serviceType = document.getElementById("ServiceType");
    var value = $("#hdnServiceType").val();
    if (serviceType != null) {
        for (var i = 0; i < serviceType.length; i++) {
            if (serviceType.options[i].text.slice(0, 2) == value) {
                serviceType.selectedIndex = i;
                GetRecordTypeDropdown();
                break;
            }
        }
    }
}

function GetRecordTypeDropdown() {
    var serviceType = $("#ServiceType option:selected");
    //$("#yourdropdownid option:selected").text();
    var serviceName = serviceType.text().substring(4);
    $.get(baseURL + "FASEntry/FillRecordType", { recordType: serviceName }, function (data) {
        var ddlRecordType = $("#RecordType");
        var options = "";
        var selectedRecordType = $("#hdnRecordType").val();

        $.each(data, function (value) {
            options = options + '<option value="' + data[value].DataVal + '" ' + (data[value].DispCode == selectedRecordType ? " selected" : "") + '>' + data[value].DispCode.toString().substring(2, 4) + ": " + data[value].DispVal + '</option>';
        });

        ddlRecordType.append(options);
    });
}

function isNumber(e) {
    var deciVal = e.target.value;
    //var regex = /^[+]?([0-9]+(?:[\.][0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;
    var regex = /^\d{0,13}(\.\d{1,4})?$/;
    if (deciVal.match(regex)) {
        return true;
    }
    else {
        if (isNaN(deciVal.split(".")[0]) == true && isNaN(deciVal.split(".")[1]) == true ||
            isNaN(deciVal.split(".")[0]) == false && isNaN(deciVal.split(".")[1]) == true ||
            isNaN(deciVal.split(".")[0]) == true && isNaN(deciVal.split(".")[1]) == false) {
            $.alert({
                title: 'Alert!',
                content: 'Please, check the decimal value!',
                buttons: {
                    tryAgain: {
                        text: 'OK',
                        btnClass: 'btn-blue',
                        action: function () {
                            e.target.value = "";
                        }
                    }
                }
            });
        }
        else {
            $.alert({
                title: 'Alert!',
                content: 'Please, check the decimal value!',
                buttons: {
                    tryAgain: {
                        text: 'OK',
                        btnClass: 'btn-blue',
                        action: function () {
                            var value = deciVal.indexOf(".");

                            var nextDot = deciVal.indexOf(".", value + 1);
                            if (nextDot > 0) {
                                //e.target.value = deciVal.substring(0, nextDot);
                                e.target.value = "";
                            } else {

                                var deci = "";
                                deci = deciVal.substring(value + 1);
                                var lessDigit = deci.length - 4;

                                e.target.value = deciVal.substring(0, deciVal.length - lessDigit);

                                //e.target.value = "";
                            }
                        }
                    }
                }
            });
        }
        return false;
    }
}

function parseJsonDate(jsonDateString) {
    var dateValue = moment(jsonDateString, "MM-DD-YYYY").format("MM-DD-YYYY").toUpperCase();
    if (!moment(jsonDateString, "MM-DD-YYYY").isValid() || dateValue == "01-01-0001" || dateValue == "INVALID DATE" || typeof jsonDateString == "undefined") {
        return null;
    } else {
        return moment(jsonDateString, "MM-DD-YYYY").format("YYYY-MM-DD").toUpperCase();
    }
}

function parseJsonDateString(jsonDateString) {
    var dateValue = moment(jsonDateString).format("MM-DD-YYYY").toUpperCase();
    if (dateValue == "01-01-0001" || dateValue == "INVALID DATE" || typeof jsonDateString == "undefined") {
        return "";
    } else {
        return moment(jsonDateString).format("MM-DD-YYYY").toUpperCase();
    }
}

function parseJsonDateTimeString(jsonDateString) {
    var dateValue = moment(jsonDateString).format("MM-DD-YYYY").toUpperCase();
    if (dateValue == "01-01-0001" || dateValue == "INVALID DATE" || jsonDateString == null || typeof jsonDateString == "undefined") {
        return "";
    } else {
        return moment(jsonDateString).format("MM-DD-YYYY").toUpperCase() + " " + new Date(jsonDateString).toLocaleTimeString();
    }
}

function replaceReason() {
    var replaceReason = document.getElementById("ReplaceReason");
    if (replaceReason != null) {
        //if ((window.location.href).includes("/ReleasedCard/Replace")) {
        if ($("#ReferWebGridTbody tr").length > 0) {
            if (($("#ReferWebGrid tr:eq(1) td:eq(1)")[0].innerText).includes("Replace") == true) {
                $("#ReplaceReason").removeAttr("disabled", "disabled");
            } else {
                $("#ReplaceReason").val("");
                $("#ReplaceReason").attr("disabled", "disabled");
            }
        }
        else {
            $("#ReplaceReason").val("");
            $("#ReplaceReason").attr("disabled", "disabled");
        }
    }
}

function splitCamelCase(input) {
    // Use a regular expression to insert a space before each uppercase letter
    const result = input.replace(/([a-z])([A-Z])/g, '$1 $2');
    return result;
}

function checkUTCExist(fieldName) {
    if (typeof $("#" + fieldName + "TimeUTC")[0] != "undefined")
        calculateUTC($("#" + fieldName + "TimeUTC"));
}

function calculateUTC(fieldName) {

    var fieldIdName = "";
    if (typeof fieldName.id == "undefined") {
        fieldIdName = fieldName[0].id;
    }
    else
        fieldIdName = fieldName.id;

    var dateField = $("#" + (fieldIdName).replace("zone", "").replace("Time", "").replace("UTC", "")).val();
    var dateData = "";
    var timeField = $("#" + (fieldIdName).replace("zone", "").replace("UTC", "")).val();
    if (dateField == "") {
        dateData = null + ' ' + timeField;
    } else {
        dateData = parseJsonDate(dateField) + ' ' + timeField;
    }

    var timeInput = dateData; //convertToSpecificDateFormat(timeField);
    var timeZoneField = "";
    var UTCField = "";
    if ($("#" + fieldIdName.replace("UTC", "zone") + " :selected").text() != "") {
        if ((fieldIdName.replace("UTC", "zone")).toLowerCase().includes("zone")) {
            timeZoneField = $("#" + fieldIdName.replace("UTC", "zone") + " :selected").text().split(":")[1].trim();
            if (fieldIdName.includes("UTC")) {
                UTCField = $("#" + (fieldIdName));
            }
            else {
                UTCField = $("#" + (fieldIdName).replace("zone", "UTC"));
            }

        } else {
            if ($("#" + fieldIdName + "zone").val() != "") {
                timeZoneField = $("#" + fieldIdName + "zone :selected").text().split(":")[1].trim();
                UTCField = $("#" + (fieldIdName) + "UTC");
            }
        }
    }
    if (timeZoneField != "") {
        if (timeField != "" && timeZoneField != "") {
            $.ajax({
                type: "GET",
                url: baseURL + "ReleasedCard/ConverUTCTimeZone",
                data: { "timeInput": timeInput, "timeZoneField": timeZoneField },
                contentType: "application/json; charset=utf-8",
                async: false,
                dataType: "json",
                success: function (data) {
                    UTCField.val(data);
                },
                error: function () {
                    //resolve(false);
                    return false;
                }
            });
        } else {
            if (dateField != "") {
                $.alert({
                    title: 'Alert!',
                    content: splitCamelCase((fieldIdName).replace("zone", "").replace("UTC", "").replace("Date", "")) + ' and Zone must be populated',
                    buttons: {
                        tryAgain: {
                            text: 'OK',
                            btnClass: 'btn-blue',
                        }
                    }
                });
            }
        }
    }

}

function convertToSpecificDateFormat(timeInput) {
    // Parse the input time in 24-hour format (HH:mm)
    const [hours, minutes] = timeInput.split(':').map(Number);

    // Create a Date object for 01-01-1900 with the parsed time
    const specificDate = new Date(1900, 0, 1, hours, minutes, 0);

    // Format the date to {01-01-1900 HH:MM:SS}
    const day = String(specificDate.getDate()).padStart(2, '0');
    const month = String(specificDate.getMonth() + 1).padStart(2, '0');
    const year = specificDate.getFullYear();
    const formattedHours = String(specificDate.getHours()).padStart(2, '0');
    const formattedMinutes = String(specificDate.getMinutes()).padStart(2, '0');
    const formattedSeconds = String(specificDate.getSeconds()).padStart(2, '0');

    const formattedDate = `{${day}-${month}-${year} ${formattedHours}:${formattedMinutes}:${formattedSeconds}}`;

    return formattedDate;
}

function fixDefaultValue() {

    replaceReason();

    //calculateUTC();

    //$('.dateclass').daterangepicker({
    //    autoUpdateInput: false,
    //    //todayHighlight: true,
    //    //showDropdowns: true,
    //    //singleDatePicker: true,
    //    //minYear: 1901,
    //    //maxYear: parseInt(moment().format('YYYY'), 10),
    //    //locale: {
    //    //    cancelLabel: 'Clear',
    //    //    //format: 'MM-DD-YYYY'
    //    //}
    //    locale: {
    //        format: 'MM-DD-YYYY'
    //    },
    //    singleDatePicker: true,
    //    showDropdowns: true,
    //    minYear: 1901,
    //    maxYear: parseInt(moment().format('YYYY'))
    //});

    //$('.dateclass').on('apply.daterangepicker', function (ev, picker) {
    //    $(this).val(picker.startDate.format('MM-DD-YYYY'));
    //});

    //$('.dateclass').on('cancel.daterangepicker', function (ev, picker) {
    //    $(this).val('');
    //});
    var toolbarOptions = [
        ['bold'], [{ 'indent': '-1' }, { 'indent': '+1' }], [{ align: '' }, { align: 'center' }, { align: 'right' }, { align: 'justify' }],

    ];

    var comment = $("#divComments");
    if (typeof $("#divComments")[0] != "undefined") {
        var quill = new Quill("#divComments", {
            theme: 'snow',
            debug: 'info',
            modules: {
                toolbar: toolbarOptions,
                keyboard: {
                    bindings: {
                        'tab': {
                            handler: function (range, context) {
                                return true;
                            }
                        }
                    }
                }
            }
        });

        quill.root.innerHTML = (viewModel["CommentText"] === null || viewModel["CommentText"] == 0 || typeof viewModel["CommentText"] == "undefined" ? "" : viewModel["CommentText"]);

        quill.clipboard.addMatcher(Node.ELEMENT_NODE, function (node, delta) {
            var plaintext = node.innerText
            var Delta = Quill.import('delta')

            if (typeof plaintext == "undefined" || plaintext == "undefined")
                plaintext = "";

            return new Delta().insert(plaintext)
        });
    }

    var CusipNumber = $("#CusipNumber");
    CusipNumber.change(function () {
        if ($("#CusipNumber").val() == "") {
            $("#errCusipNumber").text("");
            $("#CusipNumber").css("border", "");
        }
    });

    var ReferCode = $("#ReferCode");
    ReferCode.change(function () {
        if (ReferCard.val() == "") {
            $("#errReferCode").text("");
            ReferCode.css("border", "");
        }
    });

    var ReferCard = $("#ReferCard");
    ReferCard.change(function () {
        if (ReferCard.val() == "") {
            $("#errReferCard").text("");
            ReferCard.css("border", "");
        }
    });

    var InternalId = $("#InternalId");
    InternalId.change(function () {
        if (InternalId.val() == "") {
            $("#errInternalId").text("");
            InternalId.css("border", "");
        }
    });

    $("#SourceName").change(function () {
        $("#lblFiduciaryNoticeDate").text("");
    });

    $("#CountryOfIncorporation").change(function () {
        $('#PlaceOfIncorporation').empty();
        $('#PlaceOfIncorporation').append($('<option>', {
        }));
        var dataValue = $('#CountryOfIncorporation').val();
        fillPlaceOfIncorporation(dataValue, 0);
    });

    $("#FiduciaryNotice").change(function () {
        if ($("#FiduciaryNotice").val() == "") {
            $("#errFiduciaryNotice").text("");
            $("#FiduciaryNotice").css("border", "");
        }
    });


    if ($("#SourceName").val() != "" && typeof $("#SourceName").val() != "undefined") {
        if ($("#SourceName :selected").text().split(":")[1].trim() != "Fiduciary Communications") {
            var mFiduciaryNumber = $("#FiduciaryNotice").val();
            if (mFiduciaryNumber == null || mFiduciaryNumber == "") {
                var lblFiduciary = document.getElementById('lblFiduciaryNoticeDate');
                if (lblFiduciary != null)
                    lblFiduciary.innerHTML = "";
            }
        }
    }

    if ($("#CardStatus").val() == '') {
        //Set Default currency
        var currencyCode = document.getElementById("CurrencyCode");
        if (currencyCode.value == '') {
            var value = "US Dollar";
            for (var i = 0; i < currencyCode.length; i++) {
                if (currencyCode.options[i].text != "") {
                    if (currencyCode.options[i].text.split(":")[1].trim() == value) {
                        currencyCode.selectedIndex = i;
                        break;
                    }

                }
            }
        }

        //Set Default Queue Priority
        var queuePriority = document.getElementById("QueuePriority");

        if (queuePriority != null && queuePriority.value == '' && $("#CardStatus").val() == '') {
            var value = "02";
            for (var i = 0; i < queuePriority.length; i++) {
                if (queuePriority.options[i].text.substring(0, 2) == value) {
                    queuePriority.selectedIndex = i;
                    break;
                }
            }
        }

        if ($("#hdnServiceType").val() == "CB") {
            if ($("#CardStatus").val() == '') {
                //Set Default RedemptionPrice
                if ((window.location.href).includes("/ReleasedCard/Destroy") == false) {
                    var redemptionPrice = $("#RedemptionPrice");
                    if (redemptionPrice.val() == '') {
                        var value = "100";
                        redemptionPrice.val(value);
                    }
                    //Set Default RedemptionPriceUnit
                    var redemptionPriceUnit = document.getElementById("RedemptionPriceUnit");
                    if (redemptionPriceUnit.value == '') {
                        var value = "02";
                        for (var i = 0; i < redemptionPriceUnit.length; i++) {
                            if (redemptionPriceUnit.options[i].text.substring(0, 2) == value) {
                                redemptionPriceUnit.selectedIndex = i;
                                break;
                            }
                        }
                    }
                }
            }
        }


        //Set Default Voluntary/Mandatory
        var voluntaryMandatory = document.getElementById("VoluntaryMandatory");
        if (voluntaryMandatory != null) {
            if (voluntaryMandatory.value == '') {
                if ($("#hdnRecordTypeDescription").val().indexOf("Offer") > -1) {
                    var value = "V";
                    for (var i = 0; i < voluntaryMandatory.length; i++) {
                        if (voluntaryMandatory.options[i].text.substring(0, 1) == value) {
                            voluntaryMandatory.selectedIndex = i;
                            break;
                        }
                    }
                } else {
                    var value = "M";
                    for (var i = 0; i < voluntaryMandatory.length; i++) {
                        if (voluntaryMandatory.options[i].text.substring(0, 1) == value) {
                            voluntaryMandatory.selectedIndex = i;
                            break;
                        }
                    }
                }
            }
        }

        if ($("#hdnServiceType").val() == "CB" || $("#hdnServiceType").val() == "PB") {
            //Set Default Preliminary
            var preliminaryType = document.getElementById("Preliminary");
            if (preliminaryType.value == '') {
                var value = "N";
                for (var i = 0; i < preliminaryType.length; i++) {
                    if (preliminaryType.options[i].text.substring(0, 1) == value) {
                        preliminaryType.selectedIndex = i;
                        break;
                    }
                }

            }
        }

        if (recordType == "PBPT") {
            //Set Default Issue Type
            var issueType = document.getElementById("IssueType");
            if (issueType.value == '') {
                var value = "M";
                for (var i = 0; i < issueType.length; i++) {
                    if (issueType.options[i].text.substring(0, 1) == value) {
                        issueType.selectedIndex = i;
                        break;
                    }
                }
            }
        }

        if (recordType == "WRWR") {

            //Set Default Redemption Price Unit
            var redemptionPriceUnit = document.getElementById("RedemptionPriceUnit");
            if (redemptionPriceUnit.value == '') {
                var value = "01";
                for (var i = 0; i < redemptionPriceUnit.length; i++) {
                    if (redemptionPriceUnit.options[i].text.substring(0, 2) == value) {
                        redemptionPriceUnit.selectedIndex = i;
                        break;
                    }
                }
            }
            //Set Default Redemption Price Code
            var redemptionPriceCode = document.getElementById("RedemptionPriceCode");
            if (redemptionPriceCode.value == '') {
                var value = "04";
                for (var i = 0; i < redemptionPriceCode.length; i++) {
                    if (redemptionPriceCode.options[i].text.substring(0, 2) == value) {
                        redemptionPriceCode.selectedIndex = i;
                        break;
                    }
                }
            }
        }
    }
}

function getCurrentDate() {
    var d = new Date();

    var month = d.getMonth() + 1;
    var day = d.getDate();

    var output = (month < 10 ? '0' : '') + month + '-' +
        (day < 10 ? '0' : '') + day + '-' +
        d.getFullYear();

    return output;
}

function CreateDynamicField(item, sectionName) {

    var division = document.createElement('DIV');
    var result = DynamicTextBox(item.FieldLabel, item.FieldName, item.InputCols, item.FieldType, item.Idac, item.DropdownValues, sectionName, item.DisplayOnly, item);
    if (result.length > 0) { //, item.DisplayOnly
        division.innerHTML = result; //DynamicTextBox(item.FieldLabel, item.FieldName, item.InputCols, item.FieldType, item.DisplayOnly, item.Idac, item.DropdownValues, item.DisplayOnly); //, item.DropdownValues
        document.getElementById("Div" + sectionName).appendChild(division);
    }
    //if (item.FieldType == "Date") {
    //    alert("#" + item.FieldName);
    //    $("#" + item.FieldName).datepicker({
    //        format: 'mm-dd-yyyy'
    //    });

    //$("#from-datepicker").datepicker({
    //    format: 'yyyy-mm-dd'
    //});

    //}
}

function CreateGroupField(item, sectionName) {

    var division = document.getElementById("div" + item.ParentFID); // document.createElement('DIV');
    division.innerHTML = division.innerHTML + DynamicGroupField(item.FieldLabel, item.FieldName, item.InputCols, item.FieldType, item.DisplayOnly, item.Idac, item.DropdownValues, sectionName, item.DisplayOnly, item); //, item.DropdownValues
    if (item.FieldName.includes("UTC"))
        calculateUTC($("#" + item.FieldName))
}

function GetUserbyId(UserId) {
    var UserName = "";
    var dataValue = "";
    if (UserId != "") {
        $.ajax({
            type: "GET",
            url: baseURL + "FASEntry/GetUserById",
            data: { "UserId": UserId },
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            async: false,
            success: function (data) {
                UserName = data;
            }
        });
    }
    return UserName;
}

function PhoneNumberFormat(Phone_Number) {
    var phoneNum = Phone_Number.replaceAll("-", "");
    phoneNum = phoneNum != null ? phoneNum.substr(0, 3) + '-' + phoneNum.substr(3, 3) + '-' + phoneNum.substr(6, 4) : ""
    return phoneNum;
}

function GetSearchResults(DbField, Label, isFetchvalue) {
    var isExist = "";
    var dataValue = "";
    var field = $("#" + DbField);
    var fieldInput = field.val().trim();
    field.val(fieldInput);

    var FieldDescription = "";
    var FieldTitle = "";
    var TitleLength = Label.trim().split(/\s+/);
    if (TitleLength.length > 1) {
        FieldDescription = (Label).trim().replace("Select", "");
        var lastIndex = FieldDescription.lastIndexOf(' ');
        FieldTitle = FieldDescription.substring(0, lastIndex).trim();
    } else
        FieldTitle = DbField.split(/(?=[A-Z])/).join(' ');

    if (document.getElementById(DbField).hasAttribute("disabled") == false) {
        if (fieldInput == null || fieldInput == "") {
            $.alert({
                title: 'Alert!',
                content: FieldTitle + ' not found',
                buttons: {
                    tryAgain: {
                        text: 'OK',
                        btnClass: 'btn-blue',
                    }
                }
            });
        }
        else {
            return new Promise(resolve => {
                $.ajax({
                    type: "GET",
                    url: baseURL + "FASEntry/GetSearchResults",
                    data: { "DbField": DbField, "input": fieldInput },
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        var valueExist = true;
                        var FieldvalueExist = true;
                        $.each(data, function (section) {
                            var Fields = data[section];
                            //if (section > 0) {
                            if (typeof $("#" + Fields.DBField)[0] != "undefined") {
                                if ($("#" + Fields.DBField)[0].localName == "label") {
                                    if ($("#" + Fields.DBField)[0].innerHTML != "") {
                                        valueExist = false;
                                    }
                                } else {
                                    if ($("#" + Fields.DBField).val() != "") {
                                        valueExist = false;
                                    }
                                }
                                if (Fields.FieldValue != null) {
                                    FieldvalueExist = false;
                                }
                            }
                            //}
                        });

                        if (FieldvalueExist) {
                            resolve(false);
                            //isExist = false;
                            $.alert({
                                title: 'Alert!',
                                content: FieldTitle + ' not found',
                                buttons: {
                                    tryAgain: {
                                        text: 'OK',
                                        btnClass: 'btn-blue',
                                    }
                                }
                            });
                        }
                        else {
                            resolve(true);
                            //isExist = true;
                            if (isFetchvalue) {
                                if (valueExist == false) {
                                    $.confirm({
                                        title: 'Confirm!',
                                        type: 'blue',
                                        content: "Do you wish to overwrite the existing " + FieldTitle + " information?",
                                        buttons: {
                                            Yes: {
                                                text: 'Yes',
                                                btnClass: 'btn-blue',
                                                action: function () {
                                                    RetrieveSearchResults(data);
                                                },
                                            },
                                            somethingElse: {
                                                text: 'No',
                                                btnClass: 'btn-blue',
                                                action: function () {

                                                }
                                            },
                                        }
                                    });
                                }
                                else {
                                    RetrieveSearchResults(data);
                                }
                            }
                        }
                    }
                });
            });
        }
    }
    return isExist;
}

function RetrieveSearchResults(data) {
    $.each(data, function (section) {
        //if (section > 0) {
        var Fields = data[section];
        if (typeof $("#" + Fields.DBField)[0] != "undefined") {
            if (Fields.DataFormat == "Text" || Fields.DataFormat == "Deci" || Fields.DataFormat == "Alph") {
                if (Fields.FieldValue == null) {
                    $("#" + Fields.DBField).val("");
                } else if (Fields.DataFormat == "Deci") {
                    $("#" + Fields.DBField).val(parseFloat(Fields.FieldValue));
                }
                else if (Fields.FieldDescription.indexOf("Phone") > -1) {
                    $("#" + Fields.DBField).val(PhoneNumberFormat(Fields.FieldValue));
                }
                else {
                    $("#" + Fields.DBField).val(Fields.FieldValue);
                }
            }
            else if (Fields.DataFormat == "Code") {
                if (Fields.FieldValue == null) {
                    $("#" + Fields.DBField).val("");
                } else {
                    var FieldName = document.getElementById(Fields.DBField);
                    for (var i = 0; i < FieldName.length; i++) {
                        if (FieldName.options[i].text != "") {
                            if (FieldName.options[i].text.split(":")[1].trim() == Fields.FieldValue) {
                                FieldName.selectedIndex = i;
                                break;
                            }
                        }
                    }
                }
                if (typeof $("#" + Fields.DBField + "Description")[0] != "undefined") {
                    $("#" + Fields.DBField + "Description").val("");
                }
            }
            else if (Fields.DataFormat == "Date") {
                if (Fields.FieldValue == null) {
                    $("#" + Fields.DBField).val("");
                } else {
                    var inputDateString = Fields.FieldValue;
                    var formattedDate = parseCustomDateFormat(inputDateString);
                    $("#" + Fields.DBField).val(formattedDate);
                    $("#" + Fields.DBField).datepicker("setDate", formattedDate);
                }
            }
            else if (Fields.DataFormat == "Label") {
                var DbField = document.getElementById(Fields.DBField);
                if (Fields.FieldValue == null) {
                    DbField.innerHTML = "";
                } else {
                    var inputDateString = Fields.FieldValue;
                    DbField.innerHTML = "";
                    DbField.innerHTML = parseCustomDateFormat(inputDateString);
                }
            }

            $("#" + Fields.DBField).css("border", "");
            $("#err" + Fields.DBField).text("");
        }
        //}
    });
}

function DynamicTextBox(caption, fieldName, cols, fieldType, FID, dropDownValues, sectionId, isDisabled, item) {

    var dataType = "";
    var controlType = "";

    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "FIITicklerDate":
            dataType = "date";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        case "Label":
            dataType = "label";
            controlType = "label";
            break;
        case "Deci":
            dataType = "text";
            controlType = "input";
            break;
        case "Time":
            dataType = "time";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
    }


    if (dataType == "dropdown") {

        if (sectionId == 65) {
            if (activeCardStatus == "Approve") {
                caption = caption.replaceAll("Proofread", "Approval/Proofread");
            }
            fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);

            var htmlCode = "";

            htmlCode += '<div class="row mt-1" id=div' + FID + '>';

            htmlCode +=
                '<div class="col-md-2">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>' +
                '<div class="col-md-' + cols + '">' +
                '<label for="' + fieldName + '" class="form-label">' + GetUserbyId(fieldData) + '</label>' +
                '<input autocomplete="off" type="text" id="' + fieldName + '" class="form-control input-field" name="' + fieldName + '" value="' + viewModel[fieldName] + '" style="display:none">' +
                '<span id="err' + fieldName + '" style="color:red"></span>' +
                '</div>' +
                (fieldName == "FiduciaryNotice" ? '<div class="col-md-2">' +
                    '<label id="' + fieldName + '" class="form-label"></label> </div>' : '') +
                '</div>';

            return htmlCode;

        }
        else {
            var options = "";

            $.each(dropDownValues, function (value) {
                options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + (viewModel[fieldName] == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
            });
            var htmlCode = "";

            if (item.LabelPrefix != null && item.LabelPrefix != "") {
                htmlCode +=
                    '<div class="row mt-1" id=divPrefix' + FID + '>' +
                    '<div class="col-md-' + (2 + cols) + '">' +
                    '<label for="' + fieldName + '" style="color:#117899" class="fw-bold">' + item.LabelPrefix + ':</label>' +
                    '</div>' +
                    '</div>';
            }
            htmlCode += '<div class="row mt-1" id=div' + FID + '>';

            htmlCode +=
                '<div class="col-md-2">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>' +
                '<div class="' + (sectionId == 1 ? 'col-md-' + cols : 'col-md-' + cols + ' w-auto') + '">' +
                '<select id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (isDisabled ? " disabled" : "") + '  onkeydown="ValidateDropdownKeydown(event, this)">' +
                '<option selected></option>' +
                options +
                '</select>' +
                '<span id="err' + fieldName + '" ></span>' +
                '</div>' +
                '</div>';
            return htmlCode;
        }
    }
    else if (dataType == "Table" || fieldType == "NTable") {

        var result = "";
        result += ' <div class="row">';
        result += '     <div class="border border-primary px-3 my-1">';
        result += '         <div class="row ps-1 mt-1">';
        result += '             <div class="col-md-12 banner">';
        result += '                 <label for="inputST" class="form-label">' + item.FieldLabel + ':</label>';
        result += '             </div>';
        result += '         </div>';
        result += CreateDynamicTable(item, viewModel[item.FieldName]);
        result += '     </div>';
        result += '</div>';
        return result;
    }
    else if (dataType == "label") {
        return '<div class="row mt-1" id=div' + FID + '>' +
            '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
            '</div>';
    }
    else if (dataType == "checkbox") {
        return '<div class="row mt-1" id=div' + FID + '>' +
            '<div class="col-md-2">' +
            '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
            '</div>' +
            '<div class="col-md-' + cols + '">' +
            (fieldType == "Search" ? '<div class="input-group">' : '') +
            '<' + controlType + ' data-val="true" type="' + dataType + '" class="form-check-control input-field" id="' + fieldName + '" name="' + fieldName + '" value="' +
            viewModel[fieldName] + '"' + (viewModel[fieldName] ? " checked" : "") + (isDisabled ? " disabled" : "") + ' onchange="CheckboxClicked(\'' + fieldName + '\', this.value);"/>' +
            (controlType == "textarea" ? '</textarea>' : '') +
            '<span id="err' + fieldName + '" ></span>' +
            '</div>' +
            '</div>';
    }
    else if (fieldType == "Link") {
        var fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
        var htmlCode = '<div class="row mt-1" id=div' + FID + '>' +
            '<div class="col-md-2">' +
            '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
            '</div>' +
            '<div class="' + (controlType == "textarea" ? 'col-md' : (fieldType == "Date" || fieldType == "Time" ? 'col-md-1 w-auto' : 'col-md-' + cols)) + '">' +
            '<span class="form-label" name="' + fieldName + '" id="' + fieldName + '" ><a href="javascript:;" onclick="window.open(\'' + baseURL + 'ReleasedCard/ViewCard/' + fieldData + '\',\'_blank\');">' + fieldData + '</a></span>' +//<a href="' + viewModel["Refer"][column]["ReferCard"] + ' " target="_blank">' + viewModel["Refer"][column]["ReferCard"] + '</a> 
            '</div>' +
            '</div>';

        return htmlCode;
    }
    else {

        if (fieldName == "Comments" /*|| fieldName == "Feedback"*/) {
            return "";
        } else {
            var errFieldName = "err" + fieldName;

            var fieldData = "";
            if (fieldType == "Date" || fieldType == "FIITicklerDate") {
                fieldData = parseJsonDateString(viewModel[fieldName]);
            } else if (fieldType == "Time") {
                fieldData = parseJsonTimeString(viewModel[fieldName]);
            } else {
                fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
            }

            var fieldLength = "";
            if (item.DBDataType == "varchar" || item.DBDataType == "int") {
                fieldLength = item.FieldLength.trim();
            }
            if (item.LabelSuffix == "Unknown") {

                if (viewModel[fieldName] == "0") {
                    fieldData = "";
                }
                else if (viewModel[fieldName] == parseFloat(-1)) {
                    fieldData = "Unknown";
                }
                else {
                    fieldData = fieldData;
                }
            }

            if (fieldType == "Deci") {
                if (fieldData != "" && fieldData != "Unknown") {
                    if (fieldData.toString().split(".").length == 1) {
                        fieldData = fieldData.toFixed("1");
                    } else {
                        fieldData = fieldData;
                    }
                }
            }
            var htmlCode = "";
            if (item.LabelPrefix != null && item.LabelPrefix != "") {
                htmlCode +=
                    '<div class="row mt-1" id=divPrefix' + FID + '>' +
                    '<div class="col-md-' + (2 + cols) + '">' +
                    '<label for="' + fieldName + '" style="color:#117899" class="fw-bold">' + item.LabelPrefix + ':</label>' +
                    '</div>' +
                    '</div>';
            }

            htmlCode += '<div class="row mt-1" id=div' + FID + '>';
            htmlCode += '<div class="col-md-2">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>';
            if (fieldType == "FIITicklerDate" && $("#CardNumber").val() != "") {
                htmlCode += '<div class="col-md-2">';
            }
            else {
                htmlCode += '<div class="' + (controlType == "textarea" ? 'col-md-' + cols : (item.LabelDataFormat == "w-auto" || fieldType == "Time" ? 'col-md-1 w-auto'/* + ((fieldType == "FIITicklerDate" && $("#CardNumber").val() != "") ? "" : ' w-auto')*/ : 'col-md-' + cols)) + '">';
            }

            htmlCode += (fieldType == "Search" || item.LabelSuffix != null ? '<div class="input-group">' : '');
            if (fieldType == "FIITicklerDate" && $("#CardNumber").val() != "") {

                htmlCode += '<label id="' + fieldName + '" for="' + fieldName + '" class="form-label" style="padding: 0.100rem 0.75rem; margin-bottom: 0;">' + fieldData + '</label>';
                htmlCode += '<' + controlType + ' style="display:none;" autocomplete="off" type="' + (dataType == "date" ? 'text' : dataType) + '" maxlength="' + fieldLength + '" class="form-control input-field' +
                    (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                    (item.LabelSuffix != "Unknown" ? ((viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined") ? "" : (fieldData)) : fieldData) + '"' + (isDisabled ? " disabled" : "") + (item.LabelSuffix == "Unknown" ? (fieldData == "Unknown" ? "disabled" : "") : "") +
                    (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + /*(fieldType == "Deci" ? 'onchange="return isNumber(event);" min="0"' : '') +*/ (item.DBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') +
                    '/>';

            }
            else {
                htmlCode += '<' + controlType + ' autocomplete="off" ' + ((controlType == "textarea" || fieldType == "Search" || fieldType == "Alph") ? ' onpaste="PreventingTabs(event)"' : '') + ' type="' + (dataType == "date" ? 'text' : dataType) + '" ' + (fieldLength == 0 ? '' : ' maxlength="' + fieldLength + '"') + ' class="form-control input-field' +
                    (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                    (item.LabelSuffix != "Unknown" ? ((viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined") ? "" : (fieldData)) : fieldData) + '"' + (isDisabled ? " disabled" : "") + (item.LabelSuffix == "Unknown" ? (fieldData == "Unknown" ? "disabled" : "") : "") +
                    (dataType == "date" ? ((typeof $("#" + fieldName + "TimeUTC")[0] != "undefined" ? 'onchange="calculateUTC(' + fieldName + "TimeUTC" + ');"' : '')) + ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + /*(fieldType == "Deci" ? 'onchange="return isNumber(event);" min="0"' : '') +*/ (item.DBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') +
                    '/>' +
                    (controlType == "textarea" ? fieldData + '</textarea>' : '') +
                    (item.LabelSuffix != null ? (item.LabelSuffix.length > 0 ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field" onchange="UnknownCheckboxClicked(\'' + fieldName + '\', this.value);" id="' + fieldName + 'Checkbox" ' + (item.LabelSuffix == "Unknown" ? (fieldData == "Unknown" ? "checked" : "") : "") + ' />&nbsp;' +
                        '<label for=suf"' + fieldName + '" class="form-label">' + item.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + item.LabelSuffix + '</label>') : "") : "") +
                    (fieldType == "Search" ? '<button class="btn btn-outline-secondary input-field pt-1" type="button" id="search' + fieldName +
                        '" onclick="GetSearchResults(\'' + item.FieldName + '\',\'' + caption + '\',\'' + true + '\')"><i class="bi bi-arrow-repeat"></i></button>' : '');
            }
            htmlCode += (fieldType == "Search" || item.LabelSuffix != null ? '</div>' : '') +
                '<span id="err' + fieldName + '" ></span>' +
                '</div>' +
                '</div>';

            return htmlCode;
        }
    }
}

function UnknownCheckboxClicked(fieldName, value) {
    var chkActive = $("#" + fieldName + "Checkbox");
    var FieldName = $("input[name=" + fieldName + "]");
    var errFieldName = $("#err" + fieldName);
    var fName = $("#" + fieldName);
    if (chkActive[0].checked == true) {
        FieldName.val("Unknown");
        FieldName.attr("disabled", "disabled");
        fName.css("border", "");
        errFieldName.text("");
    } else {
        FieldName.val("");
        FieldName.removeAttr("disabled");
    }

    chkActive.val(chkActive.is(":checked"));
}

function UnknownSubTableCheckboxClicked(fieldName, rowId, value) {
    var chkActive = $("#" + fieldName + rowId + "Checkbox");
    var FieldName = $("input[name=" + fieldName + rowId + "]");
    var errFieldName = $("#err" + fieldName + rowId);
    var fName = $("#" + fieldName + rowId);
    if (chkActive[0].checked == true) {
        FieldName.val("Unknown");
        FieldName.attr("disabled", "disabled");
        fName.css("border", "");
        errFieldName.text("");
    } else {
        FieldName.val("");
        FieldName.removeAttr("disabled");
    }

    chkActive.val(chkActive.is(":checked"));
}

function CheckboxClicked(fieldName, value) {
    var chkActive = $("#" + fieldName);

    chkActive.val(chkActive.is(":checked"));
}

function DynamicGroupField(caption, fieldName, cols, fieldType, isEnable, FID, dropDownValues, sectionId, isDisabled, item) {

    var dataType = "";
    var controlType = "";

    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "FIITicklerText":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Label":
            dataType = "label";
            controlType = "label";
            break;
        case "Deci":
            dataType = "text";
            controlType = "input";
            break;
        case "Time":
            dataType = "time";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
        // code block
    }

    if (dataType == "dropdown" || fieldType == "FIITicklerCode") {
        var options = "";
        var selectedValue = "";
        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + (viewModel[fieldName] == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
            if (viewModel[fieldName] == dropDownValues[value].DataVal) {
                selectedValue = dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal;// (fieldName.includes("Unit") == true ? dropDownValues[value].DispVal : dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal);
                //return false;
            }
        });
        if (sectionId == 1 || sectionId == 55 || sectionId == 65) {
            var htmlCode = "";
            if (caption.trim() != "Code" && caption.trim() != "Description") {
                htmlCode += '<div class="col-md-' + (sectionId == 55 || sectionId == 65 ? '4' : '2') + '">' +
                    '</div>' +
                    '<div class="col-md-2">';
            }
            if (fieldType == "FIITicklerCode") {
                htmlCode +=
                    '<div class="col-md-' + ((item.LabelDataFormat == "w-auto") ? '1 w-auto' : ((item.LabelCols != 0) ? item.LabelCols : 1)) + '">';
            }
            htmlCode +=
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>';

            if (fieldType == "FIITicklerCode") {
                htmlCode += '<div class="col-md-' + ($("#CardNumber").val() != "" ? cols : cols + ' w-auto') + '">';
            } else {
                htmlCode += '<div class="col-md-' + cols + '">';
            }
            if (fieldType == "FIITicklerCode" && $("#CardNumber").val() != "") {
                htmlCode += '<label id="' + fieldName + '" for="' + fieldName + '" class="form-label" style="padding: 0.100rem 0.75rem; margin-bottom: 0;">' + selectedValue + '</label>' +
                    '<select style="display:none;" id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (isDisabled ? " disabled" : "") + '  onkeydown="ValidateDropdownKeydown(event, this)">' +
                    '<option></option>' +
                    options +
                    '</select>';
            } else {
                htmlCode += '<select id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (isDisabled ? " disabled" : "") + '  onkeydown="ValidateDropdownKeydown(event, this)">' +
                    '<option></option>' +
                    options +
                    '</select>';
            }
            htmlCode += '<span id="err' + fieldName + '" ></span>' +
                '</div>';
            return htmlCode;
        }
        else {
            if (item.LabelPrefix != null && item.LabelPrefix != "") {
                var PrefixhtmlCode =
                    '<div class="col-md-' + ((item.LabelCols != 0) ? item.LabelCols + cols : 1 + cols) + '">' +
                    '<label for="' + fieldName + '" style="color:#117899" class="fw-bold">' + item.LabelPrefix + ':</label>' +
                    '</div>';
                $("#divPrefix" + item.ParentFID).append(PrefixhtmlCode);
            }
            var htmlCode = "";
            htmlCode +=
                '<div class="col-md-' + ((item.LabelDataFormat == "w-auto") ? '1 w-auto' : ((item.LabelCols != 0) ? item.LabelCols : 1)) + '">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>' +
                '<div class="col-md-' + ((caption == "Timezone") ? cols : cols + ((fieldType == "FIITicklerCode" && $("#CardNumber").val() != "") ? "" : ' w-auto')) + '">';
            if (fieldType == "FIITicklerCode" && $("#CardNumber").val() != "") {
                htmlCode += '<label id="' + fieldName + '" for="' + fieldName + '" class="form-label" style="padding: 0.100rem 0.75rem; margin-bottom: 0;">' + selectedValue + '</label>' +
                    '<select style="display:none;" id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (isDisabled ? " disabled" : "") + '  onkeydown="ValidateDropdownKeydown(event, this)">' +
                    '<option></option>' +
                    options +
                    '</select>';
            } else {
                htmlCode += '<select id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (fieldName.toLowerCase().includes("zone") == true ? 'onchange="calculateUTC(' + fieldName + ');"' : '') + (isDisabled ? " disabled" : "") + '  onkeydown="ValidateDropdownKeydown(event, this)">' +
                    '<option></option>' +
                    options +
                    '</select>';
            }
            htmlCode += '<span id="err' + fieldName + '" ></span>' +
                '</div>';
            return htmlCode;
        }
    }
    else if (sectionId == 1) {

        var fieldData = "";

        if (fieldType == "Date") {
            fieldData = parseJsonDateString(viewModel[fieldName]);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
        }

        var htmlCode = "";

        if (caption.trim() != "Code" && caption.trim() != "Description") {
            htmlCode += '<div class="col-md-' + (sectionId == 55 || sectionId == 65 ? '4' : '2') + '">' +
                '</div>' +
                '<div class="col-md-2">';
        }
        if (fieldType == "FIITicklerText") {
            htmlCode +=
                '<div class="col-md-' + ((item.LabelDataFormat == "w-auto") ? '1 w-auto' : ((item.LabelCols != 0) ? item.LabelCols : 1)) + '">';
        }
        htmlCode +=
            '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
            '</div>';
        if (fieldType == "FIITicklerText") {
            htmlCode += '<div class="' + (fieldType == "Time" ? 'col-md-1 w-auto' : (caption == "Description" ? 'col-md' : 'col-md-' + cols)) + '">';
        } else {
            htmlCode += '<div class="col-md-' + cols + '">';
        }

        if (fieldType == "FIITicklerText" && $("#CardNumber").val() != "") {
            htmlCode += '<label id="lbl' + fieldName + '" for="' + fieldName + '" class="form-label" style="padding: 0.100rem 0.75rem; margin-bottom: 0;">' + fieldData + '</label>';
            htmlCode += '<' + controlType + ' type="' + (dataType == "date" ? 'text' : dataType) + '" style="display:none;" class="form-control input-field' + (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                ((viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" || ((dataType == "date" ? !isValidDate(viewModel[fieldName]) : false))) ? "" : fieldData) + '"' + (isDisabled ? " disabled" : "") +
                (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + '/>' +
                (controlType == "textarea" ? fieldData + '</textarea>' : '');
        } else {
            htmlCode += '<' + controlType + ' type="' + (dataType == "date" ? 'text' : dataType) + '" class="form-control input-field' + (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                ((viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" || ((dataType == "date" ? !isValidDate(viewModel[fieldName]) : false))) ? "" : fieldData) + '"' + (isDisabled ? " disabled" : "") +
                (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + '/>' +
                (controlType == "textarea" ? fieldData + '</textarea>' : '') +
                '<span id="err' + fieldName + '" ></span>' +
                '</div>';
        }

        return htmlCode;
    }
    else {
        if (sectionId == 55 || sectionId == 65) {
            var fieldData = "";
            if (activeCardStatus == "Approve") {
                caption = caption.replaceAll("Proofread", "Approval/Proofread");
            }

            if (fieldType == "Date") {
                fieldData = parseJsonDateTimeString(viewModel[fieldName]);
            } else if (fieldType == "Time") {
                fieldData = parseJsonTimeString(viewModel[fieldName]);
            } else {
                fieldData = (viewModel[fieldName] === null ? "" : viewModel[fieldName]); //
            }
            return '<div class="col-md-4">' +
                '</div>' +
                '<div class="col-md-2">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>' + '<div class="col-md-' + cols + '">' +
                '<div class="input-group">' +
                '<label for="' + fieldName + '" id="' + fieldName + '" name="' + fieldName + '" class="form-label col-md-1 w-auto">' + fieldData + '</label>' +
                '</div>' +
                '<span id="err' + fieldName + '" ></span>' +
                '</div>';

        }
        else if (dataType == "label") {
            var fieldData = "";
            if (item.DBDataType == "datetime") {
                fieldData = parseJsonDateString(viewModel[fieldName]);
            } else {
                fieldData = (viewModel[fieldName] === null ? "" : viewModel[fieldName]);
            }

            return '<div class="col-md-2"> <label id="' + fieldName + '" name ="' + fieldName + '" class="form-label">' + fieldData + '</label> </div>';
        }
        else {

            var fieldData = "";
            if (fieldType == "Date") {
                fieldData = parseJsonDateString(viewModel[fieldName]);
            } else if (fieldType == "Time") {
                fieldData = parseJsonTimeString(viewModel[fieldName]);
            } else {
                fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
            }

            if (fieldType == "Deci") {
                if (fieldData != "" && fieldData != "Unknown") {

                    if (fieldData.toString().split(".").length == 1) {
                        fieldData = fieldData.toFixed("1");
                    } else {
                        fieldData = fieldData;
                    }
                }
            }

            var fieldLength = "";
            if (item.DBDataType == "varchar" || item.DBDataType == "int") {
                fieldLength = item.FieldLength.trim();
            }
            var htmlCode = "";

            if (item.LabelPrefix != null && item.LabelPrefix != "") {
                var PrefixhtmlCode =
                    '<div class="col-md-' + ((item.LabelCols != 0) ? item.LabelCols + cols : 1 + cols) + '">' +
                    '<label for="' + fieldName + '" style="color:#117899" class="fw-bold">' + item.LabelPrefix + ':</label>' +
                    '</div>';
                $("#divPrefix" + item.ParentFID).append(PrefixhtmlCode);
            }

            htmlCode +=
                '<div class="col-md-' + ((item.LabelDataFormat == "w-auto") ? '1 w-auto' : ((item.LabelCols != 0) ? item.LabelCols : 1)) + '">' +
                '<label for="' + fieldName + '" style="' + (item.PseudoFields == true ? "color:#00A36C" : "") + '" class="form-label ' + (item.PseudoFields == true ? "fw-bold" : "") + '">' + caption + ':</label>' +
                '</div>' +
                '<div class="' + (fieldType == "Time" ? 'col-md-1 w-auto' : (caption == "Description" ? 'col-md' : 'col-md-' + cols)) + '">';
            if (fieldType == "FIITicklerText" && $("#CardNumber").val() != "") {
                htmlCode += '<label id="lbl' + fieldName + '" for="' + fieldName + '" class="form-label" style="padding: 0.100rem 0.75rem; margin-bottom: 0;">' + fieldData + '</label>';
                htmlCode += '<' + controlType + ' type="' + (dataType == "date" ? 'text' : dataType) + '" style="display:none;" class="form-control input-field' + (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                    ((viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" || ((dataType == "date" ? !isValidDate(viewModel[fieldName]) : false))) ? "" : fieldData) + '"' + (isDisabled ? " disabled" : "") +
                    (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + '/>' +
                    (controlType == "textarea" ? fieldData + '</textarea>' : '');
            } else {
                htmlCode += '<' + controlType + ' type="' + (dataType == "date" ? 'text' : dataType) + '" ' + (fieldType == "Time" ? 'onchange="calculateUTC(' + fieldName + ');"' : '') + ((controlType == "textarea" || fieldType == "Search" || fieldType == "Alph") ? ' onpaste="PreventingTabs(event)"' : '') + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="form-control input-field' + (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value="' +
                    fieldData + '"' + (isDisabled ? " disabled" : "") +
                    (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') +
                    (item.DBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') + '/>' +
                    (controlType == "textarea" ? fieldData + '</textarea>' : '');
            }
            htmlCode += '<span id="err' + fieldName + '" ></span>' +
                '</div>';

            return htmlCode;
        }
    }
}

function GoBack() {
    window.location.reload(history.back());
}

function QueueSubmit(value) {
    if (value > 0) {
        $.alert({
            title: 'Alert!',
            type: 'Success',
            autoClose: false,
            content: 'Invalid Operation!',
            buttons: {
                tryAgain: {
                    text: 'OK',
                    btnClass: 'btn-blue',
                }
            }
        });
        return false;
    }

    var cardStatus = 0;
    if (gCardStatus == $("#hdnProofReadingStatus").val()) {
        cardStatus = $("#hdnProofReadingStatus").val();
    }
    else if (gCardStatus == $("#hdnApproveStatus").val()) {
        //cardStatus = $("#hdnProofReadingStatus").val();
        cardStatus = $("#hdnApproveStatus").val();
    } else {
        cardStatus = $("#hdnInprogress").val();
    }
    var recordType = $("#hdnRecordType").val();

    $('#btnSubmitForProofReading').attr('disabled', 'disabled');
    $('#btnSaveToQueue').attr('disabled', 'disabled');
    $('#btnSubmit').attr('disabled', 'disabled');
    $('#btnCancel').attr('disabled', 'disabled');

    $.get(baseURL + "FASEntry/RenderScreen", { name: recordType }, function (data) {
        var jsonData = {};
        jsonData["RecordNum"] = parseInt($("#RecordNum").val());
        $.each(data, function (section) {
            //FieldName(data[section], sectionName);
            var fieldName = data[section].FieldName;

            if (fieldName.includes("UTC") == false) {
                if (data[section].FieldType == "Date" || data[section].FieldType == "FIITicklerDate") {
                    var dateValue = $("#" + fieldName).val();
                    if (dateValue == "") {
                        dateValue = $("#" + fieldName).text();
                        var date = null;
                        if (dateValue != "") {
                            date = parseJsonDateTimeString(dateValue);
                        }
                        jsonData[fieldName] = date;
                    } else {
                        var date = new Date(parseJsonDate(dateValue));
                        jsonData[fieldName] = date;
                    }
                }
                else if (data[section].FieldType == "Code") {
                    jsonData[fieldName] = parseInt($("#" + fieldName).val());
                }
                else if (data[section].FieldType == "FIITicklerCode") {
                    if ($("#" + fieldName)[0].localName == "label") {
                        jsonData[fieldName] = parseInt($("#" + fieldName)[0].nextSibling.value);
                    } else {
                        jsonData[fieldName] = parseInt($("#" + fieldName).val());
                    }
                }
                else if (data[section].FieldType == "Deci") {
                    if (data[section].LabelSuffix == "Unknown") {
                        if ($("#" + fieldName).val() == "Unknown") {
                            jsonData[fieldName] = parseFloat(-1);
                        }
                        else if ($("#" + fieldName).val() == "") {
                            jsonData[fieldName] = parseFloat(0e-0);
                        }
                        else {
                            jsonData[fieldName] = parseFloat($("#" + fieldName).val());
                        }
                    }
                    else {
                        if ($("#" + fieldName).val() == "")
                            jsonData[fieldName] = null;
                        else
                            jsonData[fieldName] = parseFloat($("#" + fieldName).val());
                    }
                }
                else if (data[section].FieldType == "Cbox") {
                    var chkValue = $("#" + fieldName).val();
                    var blnValue = false;
                    if (chkValue != 'null') {
                        blnValue = (chkValue == 'true' ? true : false);
                    }
                    jsonData[fieldName] = blnValue; // parseInt($("#" + fieldName).val());
                }
                else if (data[section].FieldType == "Label") {
                    jsonData[fieldName] = $("#lbl" + fieldName).text() != "" ? $("#lbl" + fieldName).text() : null;
                }
                else if (data[section].FieldType == "Table") {
                    var tableList = [];
                    $("#" + fieldName + "WebGrid tr:not(:first)").each(function () {
                        var row = $(this);
                        var tableValue = {};
                        tableValue["TableType"] = parseInt(data[section].TableValues[0].TableType);
                        $.each(data[section].TableValues, function (column) {
                            if (data[section].TableValues[column].FieldName.includes("UTC") == false) {
                                var fieldCodeValue = "";
                                if (row.find("#" + data[section].TableValues[column].FieldName + 'span' + data[section].FieldName + parseInt(row.find(".SerialId").text())).text() == "") {
                                    fieldCodeValue = row.find("#" + data[section].TableValues[column].FieldName + 'span' + parseInt(row.find(".SerialId").text())).text()
                                } else {
                                    fieldCodeValue = row.find("#" + data[section].TableValues[column].FieldName + 'span' + data[section].FieldName + parseInt(row.find(".SerialId").text())).text()
                                }

                                var fieldLabelValue = "";
                                if (row.find("#" + data[section].TableValues[column].FieldName + 'label' + data[section].FieldName + parseInt(row.find(".SerialId").text())).text() == "") {
                                    fieldLabelValue = row.find("#" + data[section].TableValues[column].FieldName + 'label' + parseInt(row.find(".SerialId").text())).text()
                                } else {
                                    fieldLabelValue = row.find("#" + data[section].TableValues[column].FieldName + 'label' + data[section].FieldName + parseInt(row.find(".SerialId").text())).text()
                                }

                                if (data[section].TableValues[column].DBDataType == "smallint") {
                                    if (data[section].TableValues[column].FieldLabel == "#") {
                                        tableValue[data[section].TableValues[column].FieldName] = parseInt(row.find(".SerialId").text());
                                    }
                                    else if (fieldCodeValue == "") {
                                        tableValue[data[section].TableValues[column].FieldName] = null;

                                    }
                                    else {
                                        //tableValue[data[section].TableValues[column].FieldName] = parseInt(row.find("td:eq(" + column + ") span").text());
                                        tableValue[data[section].TableValues[column].FieldName] = parseInt(fieldCodeValue);
                                    }
                                }
                                else if (data[section].TableValues[column].DBDataType == "decimal") {
                                    if (data[section].TableValues[column].LabelSuffix == "Unknown") {
                                        if (fieldLabelValue == "Unknown") {
                                            tableValue[data[section].TableValues[column].FieldName] = parseFloat(-1);
                                        }
                                        else if (fieldLabelValue == "") {
                                            tableValue[data[section].TableValues[column].FieldName] = null;
                                        } else {
                                            tableValue[data[section].TableValues[column].FieldName] = parseFloat(fieldLabelValue);
                                        }
                                    }
                                    else if (fieldLabelValue == "") {
                                        tableValue[data[section].TableValues[column].FieldName] = null;
                                    } else {
                                        //tableValue[data[section].TableValues[column].FieldName] = parseFloat(row.find("td:eq(" + column + ") span").text());
                                        tableValue[data[section].TableValues[column].FieldName] = parseFloat(fieldLabelValue);
                                    }
                                }
                                else if (data[section].TableValues[column].DBDataType == "datetime") {
                                    if (fieldLabelValue == "") {
                                        tableValue[data[section].TableValues[column].FieldName] = null;
                                    } else {
                                        if (data[section].TableValues[column].FieldType == "Time") {
                                            tableValue[data[section].TableValues[column].FieldName] = fieldLabelValue;
                                        }
                                        else {
                                            //tableValue[data[section].TableValues[column].FieldName] = new Date(parseJsonDate(row.find("td:eq(" + column + ") span").text()));
                                            tableValue[data[section].TableValues[column].FieldName] = new Date(parseJsonDate(fieldLabelValue));
                                        }
                                    }
                                }
                                else {
                                    if (fieldLabelValue == "") {
                                        tableValue[data[section].TableValues[column].FieldName] = null;
                                    } else {
                                        var fieldName = data[section].TableValues[column].FieldName;
                                        var inputValue = fieldLabelValue;
                                        //var inputValue = row.find("td:eq(" + column + ") span").text();
                                        if (fieldName.toLowerCase().indexOf("cusip") > -1) {
                                            if (parseInt(data[section].TableValues[column].FieldLength) == 9)
                                                inputValue = inputValue.toUpperCase();
                                        }

                                        if (inputValue == "")
                                            tableValue[data[section].TableValues[column].FieldName] = null;
                                        else
                                            tableValue[data[section].TableValues[column].FieldName] = inputValue;

                                        //tableValue[data[section].TableValues[column].FieldName] = row.find("td:eq(" + column + ") span").text();
                                    }
                                }
                            }
                        });

                        //var id = row.find("td:eq(0)").val();
                        tableList.push(tableValue);
                    });
                    jsonData[fieldName] = tableList;
                }
                else if (data[section].FieldType == "NTable") {
                    var tableList = [];
                    var rowNumber = 0;
                    //tr:not(:first) 
                    $("#" + fieldName + "WebGrid TBODY").find(".TableRow").each(function (rownum) {
                        var row = $(this);
                        var tableValue = {};
                        tableValue["TableType"] = parseInt(data[section].TableValues[0].TableType);
                        $.each(data[section].TableValues, function (column) {

                            if (data[section].TableValues[column].DBDataType == "smallint") {
                                if (data[section].TableValues[column].FieldLabel == "#") {
                                    var serialId = parseInt($("#" + fieldName + "WebGrid TBODY tr").find(".SerialId")[rownum].innerText);
                                    tableValue[data[section].TableValues[column].FieldName] = serialId; // parseInt(row.find(".SerialId").text());
                                } else {
                                    tableValue[data[section].TableValues[column].FieldName] = parseInt(row.find("td:eq(" + column + ") span").text());
                                }
                            }
                            else if (data[section].TableValues[column].FieldType == "Table") {
                                var subtableList = [];
                                var subRowNum = 0;
                                var subFieldName = data[section].TableValues[column].FieldName;
                                var subtableName = "#" + subFieldName + "WebGridSubTable" + (rownum + 1) + " TBODY tr";
                                $(subtableName).each(function () {
                                    var subrow = $(this);
                                    var subtableValue = {};
                                    subtableValue["TableType"] = parseInt(data[section].TableValues[column].TableValues[0].TableType);
                                    var dataCol = 0;
                                    $.each(data[section].TableValues[column].TableValues, function (subcolumn) {
                                        if (data[section].TableValues[column].TableValues[subcolumn].DBDataType == "smallint") {
                                            if (data[section].TableValues[column].TableValues[subcolumn].FieldLabel == "#") {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseInt(subrow.find(".SubTableSerialId")[subRowNum].innerText);
                                            }
                                            else if (subrow.find("td:eq(" + dataCol + ") span").text() == "") {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                            }
                                            else {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseInt(subrow.find("td:eq(" + dataCol + ") span").text());
                                            }
                                        }
                                        else if (data[section].TableValues[column].TableValues[subcolumn].DBDataType == "decimal") {
                                            if (data[section].TableValues[column].TableValues[subcolumn].LabelSuffix == "Unknown") {
                                                if (subrow.find("td:eq(" + dataCol + ") span").text() == "Unknown") {
                                                    subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseFloat(-1);
                                                } else if (subrow.find("td:eq(" + dataCol + ") span").text() == "") {
                                                    subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                                }
                                                else {
                                                    subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseFloat(subrow.find("td:eq(" + dataCol + ") span").text());
                                                }
                                            }
                                            else if (subrow.find("td:eq(" + dataCol + ") span").text() == "") {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                            }
                                            else {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseFloat(subrow.find("td:eq(" + dataCol + ") span").text());
                                            }
                                        }
                                        else if (data[section].TableValues[column].TableValues[subcolumn].DBDataType == "datetime") {
                                            if (subrow.find("td:eq(" + dataCol + ") span").text() == "") {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                            } else {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = new Date(parseJsonDate(subrow.find("td:eq(" + dataCol + ") span").text()));
                                            }
                                        } else if (data[section].TableValues[column].TableValues[subcolumn].FieldType == "Parent") {
                                            //var fieldName = data[section].TableValues[column].TableValues[subcolumn].FieldName;
                                            var fieldName = data[section].FieldName;
                                            subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = parseInt($("#" + fieldName + "WebGrid TBODY tr").find(".SerialId")[rownum].innerText);
                                            dataCol--;
                                        }
                                        else {
                                            if (subrow.find("td:eq(" + dataCol + ") span").text() == "") {
                                                subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                            } else {

                                                var fieldName = data[section].TableValues[column].TableValues[subcolumn].FieldName;
                                                var inputValue = subrow.find("td:eq(" + dataCol + ") span").text();
                                                if (fieldName.toLowerCase().indexOf("cusip") > -1) {
                                                    if (parseInt(data[section].TableValues[column].TableValues[subcolumn].FieldLength) == 9)
                                                        inputValue = inputValue.toUpperCase();
                                                }

                                                if (inputValue == "")
                                                    subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = null;
                                                else
                                                    subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = inputValue;


                                                //subtableValue[data[section].TableValues[column].TableValues[subcolumn].FieldName] = subrow.find("td:eq(" + dataCol + ") span").text();
                                            }
                                        }
                                        dataCol++;
                                    });
                                    subtableList.push(subtableValue);
                                });
                                subRowNum++;
                                tableValue[data[section].TableValues[column].FieldName] = subtableList;
                            }
                            else if (data[section].TableValues[column].FieldType == "Radio") {

                                var defaultBasis = $("input[type='radio'][name='flexRadioDefault']:checked")[0];
                                if (typeof defaultBasis != "undefined") {
                                    if ($("input[type='radio'][name='flexRadioDefault']:checked")[0].id === "Default" + data[section].FieldName + (rownum + 1)) {
                                        tableValue[data[section].TableValues[column].FieldName] = 1;
                                    } else {
                                        tableValue[data[section].TableValues[column].FieldName] = 0;
                                    }
                                } else {
                                    tableValue[data[section].TableValues[column].FieldName] = 0;
                                }

                            }
                            else {
                                if (data[section].TableValues[column].LabelSuffix == "Unknown") {
                                    if (row.find("td:eq(" + column + ") span").text() == "Unknown") {
                                        tableValue[data[section].TableValues[column].FieldName] = parseFloat(-1);
                                    } else {
                                        tableValue[data[section].TableValues[column].FieldName] = row.find("td:eq(" + column + ") span").text();
                                    }
                                } else {
                                    tableValue[data[section].TableValues[column].FieldName] = row.find("td:eq(" + column + ") span").text();
                                }
                            }

                        });
                        rowNumber++;
                        tableList.push(tableValue);
                    });

                    jsonData[fieldName] = tableList;
                }
                else {
                    if (data[section].DBDataType == "int") {
                        jsonData[fieldName] = parseInt($("#" + fieldName).val());
                    }
                    else {
                        var inputValue = $("#" + fieldName).val();
                        if (fieldName.toLowerCase().indexOf("cusip") > -1) {
                            if (parseInt(data[section].FieldLength) == 9)
                                inputValue = inputValue.toUpperCase();
                        }

                        if (inputValue == "") {
                            jsonData[fieldName] = null;

                        }
                        else
                            jsonData[fieldName] = inputValue;
                    }
                }
            }
        });

        jsonData["CardStatus"] = cardStatus;

        var quill = new Quill("#divComments");
        var quill_content = quill.root.innerHTML;
        jsonData["CommentText"] = quill_content;

        var jsonValue = { "json": JSON.stringify(jsonData) }

        $.ajax({
            type: "POST",
            url: baseURL + "FASEntry/SaveFASEntry",
            data: JSON.stringify(jsonValue),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (response) {
                if (response != null) {
                    //var errResult = isNaN(response) == true ? 'Card' : 'Record';

                    $('#btnSubmitForProofReading').removeAttr('disabled');
                    $('#btnSaveToQueue').removeAttr('disabled');
                    $('#btnSubmit').removeAttr('disabled');
                    $('#btnCancel').removeAttr('disabled');
                    if (isNaN(response) == false || response.length == 11) {
                        var CardOrRecord = isNaN(response) == true ? 'Card' : 'Record';
                        $.confirm({
                            title: 'Success!',
                            content: CardOrRecord + ' number ' + response + ' has been added or updated successfully!',
                            type: 'blue',
                            typeAnimated: true,
                            buttons: {
                                tryAgain: {
                                    text: 'OK',
                                    btnClass: 'btn-blue',
                                    action: function () {
                                        //location.href = baseURL + "Home/ScreenMenu"; // ('@Url.Action("ScreenMenu", "Home")');
                                        //location = document.referrer;
                                        if ($("#CardStatus").val() == '461') {
                                            location.href = baseURL + "ReleasedCard/ViewCard/" + response;
                                        } else {
                                            location.href = baseURL + "FASViewCard/Index/" + response;
                                        }
                                    }
                                }
                            }
                        });
                    }
                    else {

                        var UpdateOrAdd = parseInt($("#RecordNum").val()) == 0 ? 'Failed to Save Record' : 'Update Failed';

                        $.confirm({
                            title: UpdateOrAdd,
                            content: response,
                            type: 'red',
                            theme: 'modern',
                            buttons: {
                                ok: {
                                    text: 'OK',
                                    btnClass: 'btn-red',
                                    action: function () {
                                        // Any additional actions can be added here
                                    }
                                }
                            }
                        });
                    }

                } else {
                    $('#btnSubmitForProofReading').removeAttr('disabled');
                    $('#btnSaveToQueue').removeAttr('disabled');
                    $('#btnSubmit').removeAttr('disabled');
                    $('#btnCancel').removeAttr('disabled');
                    alert("Something went wrong");
                }
            },
        });

    });

    return true;
}

function CreateDynamicTable(item, data) {

    var result = "";
    result += '           <div class="row ps-1 mt-1" id="div' + item.FieldName + 'Header">';
    var fieldValue = item.TableValues;
    var searchCommand = "";
    var jsonValue = JSON.stringify(item.TableValues).toString().replaceAll('"', '¿').replaceAll("'", "§");
    $.each(fieldValue, function (field) {
        if (fieldValue[field].CodeIdac == null) {
            result += CreateDynamicTableTextBox(fieldValue[field], fieldValue, item.FieldName, jsonValue);
        }
        if (fieldValue[field].FieldType == "Search") {
            searchCommand = "Search" + fieldValue[field].FieldName;
        }
    });

    result += '         <div class="col-md-1 w-auto d-flex mt-4 justify-content-center" id="Save' + item.FieldName + 'ButtonDiv">' +
        '<div><a href="javascript:;" id="Save' + item.FieldName + 'WebGrid" onclick = "AddRowData(\'' + item.FieldName + 'WebGrid\',\'' + item.FieldName + 'WebGridTbody\', \'' + jsonValue + '\',\'' + searchCommand + '\',\'' + item.LabelSuffix + '\',\'' + item.FieldType + '\', \'' + item.FieldName + '\', \'' + item.FieldLabel + '\')"><i class="bi bi-plus-square"></i></a><div id="addButtons' + item.FieldName + '"></div>' +
        '</div>';
    result += '         </div>';
    result += '         <div class="row ps-1 mt-1">';
    result += '             <section id="detail">';
    result += '                 <div class="col-md-12" id="div' + item.FieldName + '">';
    result += '                            <table id="' + item.FieldName + 'WebGrid" name="' + item.FieldName + 'WebGrid" class="table table-bordered border-primary">';
    result += '                                 <thead class="table-primary ">';
    if (item.LabelSuffix == "FALSE") {
        result += '                                 <th> Actions</th>';
    }
    var isDefault = false;
    $.each(item.TableValues, function (section) {
        var fieldValue = item.TableValues[section];
        if (fieldValue.TableCols == true || fieldValue.TableCols == 10) {
            if (fieldValue.FieldType != "Radio") {
                result += '                             <th>' + fieldValue.FieldLabel.replaceAll("Select ", "") + '</th>';
            } else {
                isDefault = true;
            }

            // }
        }
    });
    if (item.LabelSuffix == true || item.LabelSuffix == null) {
        result += '                                 <th> Actions</th>';
    }
    result += '                            </thead>';
    result += '                            <tbody id="' + item.FieldName + 'WebGridTbody">';

    //var rowData = "";

    tblDynamic = $("#" + item.FieldName + "WebGridTbody");

    $.each(data, function (field) { //viewModel[item.FieldName]
        result += '<tr class="TableRow CheckRow">';
        var serialNum = data[field][item.TableValues[(item.LabelSuffix == 'FALSE' ? 1 : 0)].FieldName];//viewModel[item.FieldName]
        var defaultValue = null;
        var rowName = item.FieldName + serialNum;
        if (item.LabelSuffix == "FALSE") {
            result += '<td>' +
                '<a class="EditInit' + rowName + '" href="javascript:;"> <i class="bi bi-pencil-square px-3"></i></a>' +
                '<a class="DeleteInit' + rowName + '" href="javascript:;"><i class="bi bi-trash px-3"></i></a>' +
                '<a href="javascript:;" class="UpdateInit' + rowName + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                '<a class="CancelInit' + rowName + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>';
            if (isDefault == true) {
                defaultValue = data[field][item.TableValues[0].FieldName];
                result +=
                    '<br>' +
                    '<br>' +
                    'Select default &nbsp;' +
                    //'<br>' +
                    '<input class="form-check-input" type="radio" name="flexRadioDefault" id="Default' + rowName + '" ' + (defaultValue == true ? 'checked' : "") + '>';
            }
            result += '</td>';
        }

        $.each(item.TableValues, function (column) {
            var fieldValue = item.TableValues[column];
            if (item.TableValues[column].DisplayOnly == false) {
                if (fieldValue.FieldName == "BasisDefault") {
                    defaultValue = data[field][fieldValue.FieldName];
                }
                result += InsertTableRows(fieldValue, serialNum, data[field][fieldValue.FieldName], rowName, jsonValue);
                //data[field][fieldValue.FieldName]
            }
            //result += '                             <th>' + fieldValue.FieldLabel + '</th>';
        });

        if (item.LabelSuffix != "FALSE") {
            result += '<td>' +
                '<a class="EditInit' + rowName + ' editButton" href="javascript:;"> <i class="bi bi-pencil-square px-3"></i></a>' +
                '<a class="DeleteInit' + rowName + ' deleteButton" href="javascript:;"><i class="bi bi-trash px-3"></i></a>' +
                '<a href="javascript:;" class="UpdateInit' + rowName + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                '<a class="CancelInit' + rowName + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>' +
                '</td>';
        }
        result += '</tr>';
        /*Edit*/
        $(document).on("click", ".EditInit" + rowName, function () {

            var jsonObject = item.TableValues;
            var hiddenTableCols = true;
            var inputVal = true;
            var row = $(this).closest("tr");
            $.each(jsonObject, function (field) {
                if (jsonObject[field].TableCols == "11" || jsonObject[field].CodeIdac != null) {
                    hiddenTableCols &= false;
                } else {
                    hiddenTableCols = true;
                }
                if (field > 0 && jsonObject[field].FieldType != "Container") {
                    var input = $("#" + jsonObject[field].FieldName);
                    if (input.val() != "") {
                        inputVal = false;
                    }
                }
            });

            function EditingHiddenCols() {
                row.addClass("CheckTableClass");
                $("#addButtons" + item.FieldName).show();
                var tblDynamicRows = $("#" + item.FieldName + "WebGridTbody tr");

                $.each(tblDynamicRows, function (field) {
                    tblDynamicRows[field].bgColor = "";
                });

                for (var i = 0; i < tblDynamicRows.length; i++) {
                    $("#" + item.FieldName + "WebGridTbody tr").find(".editButton")[i].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                }

                $(".editButton").show();
                $(document).find(".deleteButton").show();
                $.each(jsonObject, function (field) {
                    $("td", row).each(function (column) {
                        row[0].bgColor = "#eef5ff";
                        if (jsonObject[field].FieldType == "UtcLabel") {
                            calculateUTC($("#" + jsonObject[field].FieldName));
                        }

                        if (jsonObject[field].FieldType != "Serial" && jsonObject[field].FieldType != "UtcLabel") {
                            var input = $("#" + jsonObject[field].FieldName);
                            if (column > 0) {
                                if (row.find("#" + jsonObject[field].FieldName + "Input" + rowName)[0].id == jsonObject[field].FieldName + "Input" + rowName) {
                                    if (jsonObject[field].FieldType == "Text") {
                                        input[0].value = row.find("#" + jsonObject[field].FieldName + "Input" + rowName)[0].innerText;
                                        return false;
                                    }
                                    else if (jsonObject[field].FieldType == "Code") {
                                        var option = row.find("#" + jsonObject[field].FieldName + "Input" + rowName + " :selected")[0].innerText;
                                        var selectField = document.getElementById(jsonObject[field].FieldName);
                                        for (var i = 0; i < selectField.length; i++) {
                                            if (selectField.options[i].text != "") {
                                                if (selectField.options[i].text == option) {
                                                    selectField.selectedIndex = i;
                                                    return false;
                                                    break;
                                                }
                                            } else if (option == "") {
                                                selectField.selectedIndex = 0;
                                            }
                                        }
                                    }
                                    else if (jsonObject[field].FieldType == "Date") {
                                        input[0].value = row.find("#" + jsonObject[field].FieldName + "label" + rowName)[0].innerText;
                                        $("#" + jsonObject[field].FieldName).datepicker("setDate", row.find("#" + jsonObject[field].FieldName + "label" + rowName)[0].innerText);
                                        return false;
                                    }
                                    else if (jsonObject[field].FieldType == "Container") {
                                        return "";
                                    }
                                    else {
                                        input[0].value = row.find("#" + jsonObject[field].FieldName + "label" + rowName)[0].innerText;
                                        return false;
                                    }
                                }
                            }
                        }
                    });
                });

                $("#addButtons" + item.FieldName)[0].innerHTML = '<a href="javascript:;" class="UpdateInit' + rowName + ' updateButton"><i class="bi bi-check2-square px-3"></i></a><a class="CancelInit' + rowName + ' cancelButton" href="javascript:;"><i class="bi bi-x-circle-fill px-3"></i></a>';
                row.find(".DeleteInit" + rowName).hide();

                $("#Save" + item.FieldName + "WebGrid").hide();
                var editButton = row.find(".EditInit" + rowName);
                editButton[0].innerHTML = '';
            }
            if (hiddenTableCols == false) {
                if (inputVal == false) {
                    $.confirm({
                        title: 'Confirm!',
                        type: 'blue',
                        content: "Do you wish to overwrite the existing " + item.FieldLabel + "?",
                        buttons: {
                            Yes: {
                                text: 'Yes',
                                btnClass: 'btn-blue',
                                action: function () {
                                    EditingHiddenCols();
                                }
                            },
                            somethingElse: {
                                text: 'No',
                                btnClass: 'btn-blue',
                                action: function () {

                                }
                            },
                        }
                    });
                } else {
                    EditingHiddenCols();
                }

            }
            else {
                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var label = $(this).find(".label" + rowName);
                    var SelectLabel = $(this).find(".SelectLabel" + rowName);
                    var input = $(this).find(".text" + rowName);
                    var Select = $(this).find(".SelectText" + rowName);

                    if (column == 2) {
                        //inputClass.classList.add("tableClassOpen");
                        row.addClass("CheckTableClass");
                        //$("#tableClassName").val("table");
                        row.find(".UpdateInit" + rowName).css("color", "red");
                        row.find(".CancelInit" + rowName).css("color", "red");
                        //selectClass.classList.add("tableClassOpen");
                    }

                    var UnknownCbox = $(this).find(".UnknownCbox" + rowName);
                    var UnknownLabel = $(this).find(".UnknownLabel" + rowName);

                    input.show();
                    Select.show();
                    UnknownCbox.show();
                    UnknownLabel.show();

                    label.hide();
                    SelectLabel.hide();

                });
                row.find(".UpdateInit" + rowName).show();
                row.find(".CancelInit" + rowName).show();
                row.find(".DeleteInit" + rowName).hide();
                $(this).hide();
            }
        });
        /*Update*/
        $(document).on("click", ".UpdateInit" + rowName, async function () {
            var jsonObject = item.TableValues;
            var hiddenTableCols = true;
            var inputVal = true;

            if (addRowClicked == true)
                return false;

            addRowClicked = true;

            $.each(jsonObject, function (field) {
                if (jsonObject[field].TableCols == "11" || jsonObject[field].CodeIdac != null) {
                    hiddenTableCols &= false;
                } else {
                    hiddenTableCols = true;
                }
                if (field > 0 && jsonObject[field].FieldType != "Container") {
                    var input = $("#" + jsonObject[field].FieldName);
                    if (input.val() != "") {
                        inputVal = false;
                    }
                }
            });

            if (hiddenTableCols == false) {
                var row = $(".UpdateInit" + rowName).closest("tr");
                var tblDynamicRows = $("#" + item.FieldName + "WebGridTbody tr");

                $.each(jsonObject, function (field) {
                    var jsonFields = jsonObject[field];
                    var input = $("#" + jsonFields.FieldName);
                    $("td", row).each(function (column) {
                        row[0].bgColor = "";
                        if (jsonFields.FieldType != "Serial" && jsonObject[field].FieldType != "UtcLabel") {
                            if (column > 0) {
                                if (row.find("#" + jsonFields.FieldName + "Input" + rowName)[0].id == jsonFields.FieldName + "Input" + rowName) {
                                    if (jsonFields.FieldType == "Text") {
                                        row.find("#" + jsonFields.FieldName + "Input" + rowName)[0].innerText = input[0].value;
                                        row.find("#" + jsonFields.FieldName + "label" + rowName)[0].innerText = input[0].value;
                                        return false;
                                    }
                                    else if (jsonFields.FieldType == "Code") {
                                        row.find("#" + jsonFields.FieldName + "label" + rowName)[0].innerText = $("#" + jsonFields.FieldName + " :selected")[0].innerText;
                                        row.find("#" + jsonFields.FieldName + "span" + rowName)[0].innerText = $("#" + jsonFields.FieldName + " :selected").val();
                                        var option = $("#" + jsonFields.FieldName + " :selected")[0].innerText;
                                        var selectField = document.getElementById(jsonFields.FieldName + "Input" + rowName);
                                        for (var i = 0; i < selectField.length; i++) {
                                            if (selectField.options[i].text != "") {
                                                if (selectField.options[i].text == option) {
                                                    selectField.selectedIndex = i;
                                                    return false;
                                                    break;
                                                } else if (option == "") {
                                                    selectField.selectedIndex = 0;
                                                }

                                            }
                                        }
                                    }
                                    else if (jsonFields.FieldType == "Container") {
                                        var addedValue = "";
                                        var jsonObject1 = JSON.parse((jsonValue).replaceAll('¿', '"'));
                                        $.each(jsonObject1, function (field) {
                                            if (jsonObject1[field].TableCols.toString().length > 2) {
                                                if (jsonObject1[field].TableCols == jsonFields.Idac.toString().substring(1, 4)) {
                                                    if (jsonObject1[field].FieldType != "Code") {
                                                        if ($("#" + jsonObject1[field].FieldName).val() != "") {
                                                            addedValue += $("#" + jsonObject1[field].FieldName).val() + ", ";
                                                        }
                                                    } else {
                                                        if ($("#" + jsonObject1[field].FieldName + " :selected").text() != "") {
                                                            addedValue += $("#" + jsonObject1[field].FieldName + " :selected").text().split(":")[1].trim() + ", ";
                                                        }
                                                    }
                                                }
                                            }
                                        });

                                        if (addedValue.length > 0) {
                                            addedValue = addedValue.trim();
                                            addedValue = addedValue.substring(0, addedValue.length - 1);
                                        }
                                        row.find("#" + jsonFields.FieldName + "Input" + rowName)[0].innerText = addedValue;
                                        row.find("#" + jsonFields.FieldName + "label" + rowName)[0].innerText = addedValue;
                                        return false;
                                    }
                                    else {
                                        row.find("#" + jsonFields.FieldName + "Input" + rowName)[0].innerText = input[0].value;
                                        row.find("#" + jsonFields.FieldName + "label" + rowName)[0].innerText = input[0].value;
                                        return false;
                                    }
                                }

                            }
                        }
                    });
                    if (jsonFields.FieldType != "Serial" || jsonFields.FieldType != "Container") {
                        input.val("");
                    }
                });
                $("#Save" + item.FieldName + "WebGrid").show();
                $("#addButtons" + item.FieldName).hide();
                var editButton = row.find(".EditInit" + rowName);
                editButton[0].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                row.find(".DeleteInit" + rowName).show();
                row.removeClass("CheckTableClass");
            }
            else {

                replaceReason();
                var blnEditPass = true;
                var ReferExist = false;
                var referUpdateValidations1 = true;
                var referUpdateValidations2 = true;
                var CNumExist = true;
                var IntIdExist = true;
                var UpdateResult = true;
                var CheckCardnumber = true;
                var CheckReferrepeat = true;
                var blnPass1 = true;

                $.each(item.TableValues, function (field) {

                    var errInput = $("#err" + item.TableValues[field].FieldName + "Input" + rowName);
                    var editInput = $("#" + item.TableValues[field].FieldName + "Input" + rowName);

                    if (item.TableValues[field].FieldLabel != "#" && typeof $("#" + item.TableValues[field].FieldName + "Input" + rowName)[0] != "undefined") {
                        if (editInput.val().trim() != "") {
                            blnEditPass = false;
                        } else {
                            blnEditPass &= true;
                        }

                        if (editInput.val() == "") {
                            editInput.css("border", "");
                            errInput.text("");
                        }
                    }

                    if (item.TableValues[field].FieldName == "ReferCode" || item.TableValues[field].FieldName == "ReferCard" || item.TableValues[field].FieldName == "InternalId") {
                        ReferExist = true;
                    }

                    if (ReferExist) {
                        if (serialNum != 1) {
                            if ($("#ReferCodeInput" + rowName).val() != "") {
                                if ($("#ReferCodeInput" + rowName + " :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCodeInput" + rowName + " :selected").text().split(":")[1].trim() == "Replace") {
                                    referUpdateValidations1 = false;
                                }
                            }
                        }

                        if (serialNum == 1) {
                            if ($("#ReferCodeInput" + rowName).val() != "") {
                                if ($("#ReferCodeInput" + rowName + " :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCodeInput" + rowName + " :selected").text().split(":")[1].trim() == "Replace") {
                                    if ($("#InternalIdInput" + rowName).val() != "") {
                                        referUpdateValidations2 = false;
                                    }
                                }
                            }
                        }

                    }
                    if (referUpdateValidations1) {
                        var input = $("#" + item.TableValues[field].FieldName + "Input" + rowName);
                        var errInput = $("#err" + item.TableValues[field].FieldName + "Input" + rowName);
                        input.css("border", "");
                        errInput.text("");
                    }
                    if (referUpdateValidations2) {
                        var input = $("#InternalIdInput" + rowName);
                        var errInput = $("#errInternalIdInput" + rowName);
                        input.css("border", "");
                        errInput.text("");
                    }

                });

                if (blnEditPass == false) {
                    var table = item.FieldName + 'WebGrid';
                    UpdateResult &= await eval(ValidateRowEditTable(rowName, table));
                    if (UpdateResult) {
                        if (ReferExist) {
                            if ($("#ReferCardInput" + rowName).val().trim() != "") {
                                CNumExist = await eval(isCardNumberExists($("#ReferCardInput" + rowName), $("#errReferCardInput" + rowName)));
                                if (CNumExist) {
                                    CheckCardnumber = CheckCardNumber("ReferCardInput" + rowName, "ReferCodeInput" + rowName, "CardNumber");
                                }
                            }
                            if ($("#InternalIdInput" + rowName).val().trim() != "") {
                                IntIdExist = await eval(isInternalIdExists($("#InternalIdInput" + rowName), $("#errInternalIdInput" + rowName)));
                            }
                            if (IntIdExist && CNumExist) {
                                CheckReferrepeat = CheckReferRepeat("ReferCardInput" + rowName, "InternalIdInput" + rowName, table + "Tbody");
                            }
                        }
                    }

                    if (UpdateResult) {
                        if (referUpdateValidations1) {
                            if (referUpdateValidations2) {

                                if (CNumExist) {
                                    if (IntIdExist && CheckCardnumber && CheckReferrepeat) {
                                        var row;
                                        if (table.indexOf("Refer") > -1) {
                                            row = $(this).closest("tr")
                                        } else {
                                            row = $("#" + item.FieldName + "WebGridTbody tr").closest("tr");
                                        }
                                        $("td", row).each(function (column) {
                                            var Label = $(this).find(".label" + rowName);
                                            var Link = $(this).find(".link" + rowName);
                                            var SelectLabel = $(this).find(".SelectLabel" + rowName);
                                            var Text = $(this).find(".text" + rowName);
                                            var Select = $(this).find(".SelectText" + rowName + " :selected");
                                            var span = $(this).find('span:first');
                                            span.text(Select.val());
                                            if ((typeof Label[0] != "undefined" ? Label[0].className.indexOf("Refer") > -1 : false)) {
                                                if (column == 2 || column == 3) {
                                                    //Link.html()
                                                    Label.html('<a id="' + Label[0].firstChild.id + '" class="link' + rowName + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'FASViewCard/Index/' + Text.val() + '\',\'_blank\');" >' + Text.val() + '</a >');
                                                } else {
                                                    Label.html(Text.val());
                                                }
                                            } else {
                                                Label.html(Text.val());
                                            }

                                            if (column == 2) {
                                                row.removeClass("CheckTableClass");
                                            }

                                            if (Select.text() != "") {
                                                var SelectText = "";
                                                if (Select.text().split(":")[0].trim() == Select.text().split(":")[1].trim()) {
                                                    SelectText = Select.text().split(":")[1].trim();
                                                } else {
                                                    SelectText = Select.text();
                                                }
                                            }
                                            SelectLabel.html(SelectText);


                                            var UnknownCbox = $(this).find(".UnknownCbox" + rowName);
                                            var UnknownLabel = $(this).find(".UnknownLabel" + rowName);

                                            Label.show();
                                            SelectLabel.show();
                                            UnknownCbox.hide();
                                            UnknownLabel.hide();
                                            Text.hide();
                                            $(this).find(".SelectText" + rowName).hide();
                                        });
                                        row.find(".EditInit" + rowName).show();
                                        row.find(".CancelInit" + rowName).hide();
                                        row.find(".DeleteInit" + rowName).show();
                                        row.find(".UpdateInit" + rowName).hide();


                                    }

                                }

                            }
                            else {
                                $("#errInternalIdInput" + rowName).addClass("badge bg-danger text-wrap");
                                $("#errInternalIdInput" + rowName).css("width", "14rem");
                                $("#errInternalIdInput" + rowName).text("Refer ID must not be populated if Refer Code is REPLACE or DESTROY");
                                $("#InternalIdInput" + rowName).css("border", "2px solid red");
                            }
                        }
                        else {
                            $("#errReferCodeInput" + rowName).addClass("badge bg-danger text-wrap");
                            $("#errReferCodeInput" + rowName).css("width", "14rem");
                            $("#errReferCodeInput" + rowName).text("Additional Refer Codes cannot be REPLACE or DESTROY");
                            $("#ReferCodeInput" + rowName).css("border", "2px solid red");
                        }
                    }
                }
                else {
                    $.alert({
                        title: 'Alert!',
                        content: 'Fields should not be empty!',
                        buttons: {
                            tryAgain: {
                                text: 'Ok',
                                btnClass: 'btn-blue',
                            }
                        }
                    });
                }
            }
            addRowClicked = false;
        });
        //Delete
        $(document).on("click", ".DeleteInit" + rowName, function () {

            replaceReason();
            var row = $(this).closest("tr");
            var tableName = $(this).parent().parent().parent()[0].id;
            tblDynamic = $("#" + tableName);

            $.confirm({
                title: 'Confirm!',
                type: 'red',
                content: "Are you sure to delete this row?",
                buttons: {
                    Yes: {
                        text: 'Yes',
                        btnClass: 'btn-red',
                        action: function () {
                            row.remove();

                            for (var i = 0; i < tblDynamic[0].rows.length; i++) {
                                $("#" + tableName + " tr").find(".SerialId")[i].innerHTML = (i + 1);
                            }
                        }
                    },
                    somethingElse: {
                        text: 'No',
                        btnClass: 'btn-blue',
                        action: function () {

                        }
                    },
                }
            });


        });
        //Cancel
        $(document).on("click", ".CancelInit" + rowName, function () {
            var jsonObject = item.TableValues;
            var hiddenTableCols = true;
            var inputVal = true;
            $.each(jsonObject, function (field) {
                if (jsonObject[field].TableCols == "11" || jsonObject[field].CodeIdac != null) {
                    hiddenTableCols &= false;
                } else {
                    hiddenTableCols = true;
                }
            });
            if (hiddenTableCols == false) {
                var row = $(".CancelInit" + rowName).closest("tr");
                row[0].bgColor = "";
                row.removeClass("CheckTableClass");
                $.each(jsonObject, function (field) {
                    if (field > 0 && jsonObject[field].FieldType != "Container") {
                        var input = $("#" + jsonObject[field].FieldName);
                        if (input != "") {
                            input[0].value = "";
                        }
                    }
                    $(".updateButton").hide();
                    $(".cancelButton").hide();
                    $(".DeleteInit" + rowName).show();
                    $("#Save" + item.FieldName + "WebGrid").show();
                    $(".EditInit" + rowName).show();
                    $(".EditInit" + rowName)[0].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                });
            } else {
                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var span = $(this).find(".label" + rowName);
                    var select = $(this).find(".SelectLabel" + rowName);
                    var input = $(this).find(".text" + rowName);

                    if (column == 2) {
                        row.removeClass("CheckTableClass");
                    }

                    $(this).find(".errmessage").text("");
                    input.css("border", "");
                    input.val(span.text());

                    var SelectText = $(this).find(".SelectText" + rowName);
                    SelectText.css("border", "");
                    if (SelectText.length > 0) {
                        var spanText = $(this).find("span:first").text();
                        for (var i = 0; i < SelectText[0].options.length; i++) {
                            if (SelectText[0].options[i].value == spanText) {
                                SelectText[0].options[i].selected = true;
                                break;
                            }
                        }
                    }

                    var UnknownCbox = $(this).find(".UnknownCbox" + rowName);
                    var UnknownLabel = $(this).find(".UnknownLabel" + rowName);

                    if (span.text() != "Unknown") {
                        input.removeAttr("disabled");
                        UnknownCbox.prop('checked', false);
                    } else {
                        input.attr("disabled", "disabled");
                        UnknownCbox.prop('checked', true);
                    }

                    span.show();
                    select.show();
                    UnknownCbox.hide();
                    UnknownLabel.hide();
                    input.hide();
                    $(this).find(".SelectText" + rowName).hide();

                });
                row.find(".EditInit" + rowName).show();
                row.find(".UpdateInit" + rowName).hide();
                row.find(".DeleteInit" + rowName).show();
                $(this).hide();
            }
        });

    });

    result += '                            </tbody>';
    result += '                       </table>';
    result += '                 </div>';
    result += '             </section>';
    result += '         </div>';

    return result;

}

function CreateDynamicTableTextBox(item, fieldValue, tableName, jsonValue) {
    var division = DynamicTableTextBox(item.FieldLabel, item.FieldName, item.InputCols, item.FieldType, item.ReadOnly, item.Idac, item.DropdownValues, item.DisplayOnly, item, fieldValue, tableName, jsonValue);
    return division;
}

function DynamicTableTextBox(caption, fieldName, cols, fieldType, isDisabled, FID, dropDownValues, isEnable, item, fieldValue, tableName, jsonValue) {

    var jsonObject = JSON.parse((jsonValue).replaceAll('¿', '"'));
    var dataType = "";
    var controlType = "";

    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        case "Serial":
            dataType = "serial";
            controlType = "";
            break;
        case "Label":
            dataType = "label";
            controlType = "label";
            break;
        case "Deci":
            dataType = "text";
            controlType = "input";
            break;
        case "Radio":
            dataType = "radio";
            controlType = "input";
            break;
        case "Time":
            dataType = "time";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
        // code block
    }


    if (dataType == "dropdown") {
        var options = "";

        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + (viewModel[fieldName] == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
        });

        return '<div class="col-md-' + cols + ' w-auto" id=div' + FID + '>' +
            '<label for="' + fieldName + '" class="form-label">' + caption + ':</label>' +
            '<select id="' + fieldName + '" class="form-select input-field" name="' + fieldName + '"' + (fieldName.toLowerCase().includes("zone") == true ? 'onchange="calculateUTC(' + fieldName + ');"' : '') + (isDisabled ? " disabled" : "") + '>' +
            '<option selected></option>' +
            options +
            '</select>' +
            (item.LabelSuffix != null ? (item.LabelSuffix.length > 0 ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field" onchange="UnknownCheckboxClicked(\'' + fieldName + '\', this.value);" id="' + fieldName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" class="form-label">' + item.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + item.LabelSuffix + '</label>') : "") : "") +
            '<span id="err' + fieldName + '" ></span>' +

            '</div>';

    }
    else if (fieldType == "Container") {
        var result = "";
        result += ' <div class="col-md-11 row">';
        result += '     <div class="border border-primary px-3 my-1 pb-3 col-md-11">';
        result += '         <div class="row ps-1 mt-1">';
        result += '             <div class="col-md-10 banner">';
        result += '                 <label for="inputST" class="form-label">' + caption + ':</label>';
        result += '             </div>';
        result += '         </div>';
        result += '           <div class="row ps-1 mt-1">';
        $.each(jsonObject, function (field) {
            if (jsonObject[field].CodeIdac == item.Idac) {
                result += CreateDynamicTableTextBox(fieldValue[field], fieldValue, item.FieldName, jsonValue);
            }
        });
        result += '           </div>';
        result += '     </div>';
        result += '</div>';
        return result;
    }
    else if (fieldType == "Radio" || fieldType == "Parent") {
        return "";
    }
    else if (dataType == "Table") {

        return "";

    }
    else if (dataType == "checkbox") {
        return '<div class="col-md-' + cols + ' w-auto" id=div' + FID + '>' +
            '<label for="' + fieldName + '" class="form-label">' + caption + ':</label>' +
            (fieldType == "Search" ? '<div class="input-group">' : '') +
            (item.LabelSuffix != null ? (item.LabelSuffix.length > 0 ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control onchange="UnknownCheckboxClicked(\'' + fieldName + '\', this.value);" input-field" id="' + fieldName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" class="form-label">' + item.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + item.LabelSuffix + '</label>') : "") : "") +
            (controlType == "textarea" ? '</textarea>' : '') +
            '<span id="err' + fieldName + '" ></span>' +
            '</div>';
    }
    else if (dataType == "serial") {

        return '<input style=display:none; value ="" id="tableClassName"/>';
    }
    else if (dataType == "label") {
        return '<div class="col-md-' + cols + ' w-auto" id=div' + FID + '>' +
            '<label for="' + fieldName + '" class="form-label">' + caption + '</label>' +
            '</div>';
    }
    else if (dataType == "radio") {
        return "";
    }
    else {
        var errFieldName = "err" + fieldName;
        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(viewModel[fieldName]);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (viewModel[fieldName] === null ? "" : viewModel[fieldName]);
        }

        var fieldLength = "";
        if (item.DBDataType == "varchar" || item.DBDataType == "int") {
            fieldLength = item.FieldLength.trim();
        }

        return '<div class="' + (fieldType == "Time" ? 'col-md-1 w-auto' : 'col-md-' + cols + (dataType == "date" ? ' w-auto' : '')) + '" id=div' + FID + '>' +
            (caption.length > 0 ? '<label for="' + fieldName + '" class="form-label">' + caption + ':</label>' : "") +
            (fieldType == "Search" || item.LabelSuffix != null ? '<div class="input-group">' : '') +
            '<' + controlType + ' autocomplete="off" type="' + (dataType == "date" ? 'text' : dataType) + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="form-control input-field' +
            (dataType == "date" ? ' dateclass' : '') + '" name="' + fieldName + '" id="' + fieldName + '" value=""' + (fieldType == "Time" ? 'onchange="calculateUTC(' + fieldName + ');"' : '') + (fieldType == "Date" ? 'onchange="checkUTCExist(\'' + fieldName + '\');"' : '') + (isDisabled ? " disabled" : "") +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY " data-date-format="mm-dd-yyyy"' : '') +
            (item.DBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') + '/>' +
            (controlType == "textarea" ? '</textarea>' : '') +
            (item.LabelSuffix != null ? (item.LabelSuffix.length > 0 ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field" onchange="UnknownCheckboxClicked(\'' + fieldName + '\', this.value);"  id="' + fieldName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" class="form-label">' + item.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + item.LabelSuffix + '</label>') : "") : "") +
            (fieldType == "Search" ? '<button class="btn btn-outline-secondary input-field pt-1" type="button" id="search' + fieldName +
                //'" onclick="' + (fieldName.indexOf("Agent") < 0 ? 'Search' + fieldName + '()"' : 'SearchAgentNum' + '(\'' + tableFields(fieldValue) + '\')"') +
                '" onclick="GetSearchResults(\'' + item.FieldName + '\',\'' + caption + '\',\'' + true + '\')"' +
                '><i class="bi bi-arrow-repeat"></i></button>' : '') +
            (fieldType == "Search" || item.LabelSuffix != null ? '</div>' : '') +
            '<span id="err' + fieldName + '" ></span>' +
            (fieldName == "FiduciaryNotice" ? '<div class="col-md-2">' +
                '<label id="' + fieldName + '" class="form-label"></label> </div>' : '') +
            '</div>';
    }
}

function tableFields(fieldValue) {
    var result = "";
    var fieldCaption = "";
    if (fieldValue[0].FieldName.indexOf("Agent") > -1) {
        $.each(fieldValue, function (field) {
            if (field > 0) {
                result += fieldValue[field].FieldName + ",";
                fieldCaption += fieldValue[field].FieldLabel + ",";
            }
        });
        result = result.substring(0, result.length - 1);
        result += "|" + fieldCaption.substring(0, fieldCaption.length - 1) + "|";
        if (fieldValue[0].FieldName.indexOf("Trust") > -1) {
            result += "2";
        } else {
            result += "1";
        }
    }
    return result;
}

async function AddRowData(table, tableName, itemValue, functionName, LabelSuffix, tableType, fieldName, FieldLabel) {

    replaceReason();

    if (addRowClicked == true)
        return false;

    addRowClicked = true;
    var result = true;

    var isSearch = false;
    var isDefault = false;
    var isReferExist = false;

    var jsonObject = JSON.parse((itemValue).replaceAll('¿', '"').replaceAll("§", "'"));

    var blnErrText = true;
    var blnPass = true;
    var referValidations1 = true;
    var referValidations2 = true;
    var referValid = true;
    var CardNumberExist = true;
    var InternalIdExist = true;
    var CheckCardnumber = true;
    var CheckReferrepeat = true;
    var SearchValue = "";
    var SearchLabel = "";
    $.each(jsonObject, function (field) {

        var input = $("#" + jsonObject[field].FieldName);
        if (jsonObject[field].FieldLabel != "#" && typeof $("#" + jsonObject[field].FieldName)[0] != "undefined") {
            if (input.val().trim() != "") {
                blnPass = false;
            } else {
                blnPass &= true;
            }

            if (input.val() == "") {
                var errInput = $("#err" + jsonObject[field].FieldName);
                input.css("border", "");
                errInput.text("");
            }
        }

        if (jsonObject[field].FieldType == "Search") {
            if ($("#" + jsonObject[field].FieldName).val() != "") {
                isSearch = true;
                SearchValue = jsonObject[field].FieldName;
                SearchLabel = jsonObject[field].FieldLabel;
            }
            return true;
        }
        if (jsonObject[field].FieldType == "Radio") {
            isDefault = true;
            return true;
        }
        var referResult = CheckReferDetail(jsonObject[field].FieldName, tableName);
        referValidations1 &= referResult["Validations1"];
        referValidations2 &= referResult["Validations2"];
        isReferExist = referResult["ReferExist"];
    });
    if (blnPass == false) {
        if (blnErrText) {
            if (isSearch == true) {
                var isFetchvalue = false;
                result = await GetSearchResults(SearchValue, SearchLabel, isFetchvalue);
            }
            result &= await eval(ValidateTable(table));
            if (result) {
                if (isReferExist == true) {

                    if ($("#ReferCard").val() != "") {
                        CardNumberExist = await eval(isCardNumberExists($("#ReferCard"), $("#errReferCard")));
                        if (CardNumberExist) {
                            CheckCardnumber = CheckCardNumber("ReferCard", "ReferCode", "CardNumber");
                        }
                    }
                    if ($("#InternalId").val() != "") {
                        InternalIdExist = await eval(isInternalIdExists($("#InternalId"), $("#errInternalId")));
                    }
                    if (CardNumberExist && InternalIdExist) {
                        CheckReferrepeat = CheckReferRepeat("ReferCard", "InternalId", tableName);
                    }
                }
            }

            if (result == true) {
                if (referValidations1) {
                    if (referValidations2) {
                        if (CardNumberExist) {
                            if (InternalIdExist && CheckCardnumber && CheckReferrepeat) {
                                var CardInput = $("#ReferCard");
                                var errCardInput = $("#errReferCard");
                                CardInput.css("border", "");
                                errCardInput.text("");
                                var InternalIdInput = $("#InternalId");
                                var errInternalIdInput = $("#errInternalId");
                                InternalIdInput.css("border", "");
                                errInternalIdInput.text("");

                                var Table = $("#" + table);
                                var tblDynamic = $("#" + tableName);

                                var rowData = '<tr class="TableRow CheckRow">';

                                var rowId = 0;
                                var lastRow = $("#" + tableName + " tr:last");
                                var lastValue = lastRow.find(".SerialId").text();
                                if (tableType == "NTable") {
                                    if (lastRow.length > 0) {
                                        lastValue = lastRow.parent().parent().parent().parent().parent().find(".SerialId")[0].innerText;
                                    } else {
                                        lastValue = lastRow.parent().parent().parent().parent().parent().find(".SerialId").text()
                                    }
                                }
                                //var lastValue = lastRow.parent().parent().parent().parent().parent().find(".SerialId").text();
                                rowId = (lastValue == '' ? 0 : parseInt(lastValue)) + 1;
                                //var blnPass = true;

                                if (LabelSuffix == "FALSE") {
                                    rowData = rowData + '<td>' +
                                        '<a class="Edit' + table + rowId + '" href="javascript:;"> <i class="bi bi-pencil-square px-3"></i></a>' +
                                        '<a class="Delete' + table + rowId + '" href="javascript:;"><i class="bi bi-trash px-3"></i></a>' +
                                        '<a href="javascript:;" class="Update' + table + rowId + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                                        '<a class="Cancel' + table + rowId + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>';
                                    if (isDefault == true) {
                                        rowData = rowData +
                                            '<br>' +
                                            '<br>' +
                                            'Select default &nbsp;' +
                                            //'<br>' +
                                            '<input class="form-check-input" type="radio" name="flexRadioDefault" id="' +
                                            "Default" + fieldName + rowId + '">'; //checked=""
                                    }
                                    rowData = rowData +
                                        '</td>';
                                }

                                $.each(jsonObject, function (field) {
                                    var input = $("#" + jsonObject[field].FieldName);
                                    if (jsonObject[field].DisplayOnly == false) {
                                        rowData = rowData + CreateDynamicTableRows(jsonObject, rowId, field, table, itemValue);
                                    }
                                });

                                if (LabelSuffix == "null") {
                                    rowData = rowData + '<td>' +
                                        '<div id="div' + table + rowId + '"> ' +
                                        '<a href="javascript:;" class="Edit' + table + rowId + ' editButton"><i class="bi bi-pencil-square px-3"></i></a>' +
                                        '<a href="javascript:;" class="Delete' + table + rowId + ' deleteButton"><i class="bi bi-trash px-3"></i></a>' +
                                        '<a href="javascript:;" class="Update' + table + rowId + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                                        '<a class="Cancel' + table + rowId + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>' +
                                        '</div>';
                                    if (isDefault == true) {
                                        rowData = rowData +
                                            '<br>' +
                                            'Select default' +
                                            '<br>' +
                                            '<input class="form-check-input" type="radio" name="flexRadioDefault" id="Default' + rowId + '">';//checked=""
                                    }
                                    rowData = rowData +
                                        '</td>';

                                }
                                rowData = rowData + '</tr>';

                                //if (blnPass) {
                                tblDynamic.append(rowData);

                                $('.datepickerDynamic').datepicker({
                                    format: 'mm-dd-yyyy', //dd/mm/yyyy
                                    todayHighlight: true,
                                    //todayhighlight: 'TRUE',
                                    autoclose: true,
                                    updateViewDate: true,
                                    container: 'body'

                                });
                                //}
                                $.each(jsonObject, function (field) {
                                    var input = $("#" + jsonObject[field].FieldName);
                                    if (document.getElementById(jsonObject[field].FieldName) != null) {
                                        if (document.getElementById(jsonObject[field].FieldName).hasAttribute("disabled") == true) {
                                            if (jsonObject[field].ReadOnly == false) {
                                                input.removeAttr("disabled");
                                            }
                                            if (document.getElementById(jsonObject[field].FieldName + "Checkbox") != null) {
                                                document.getElementById(jsonObject[field].FieldName + "Checkbox").checked = false;
                                            }
                                        }
                                    }
                                    input.val("");
                                    var errInput = $("#err" + jsonObject[field].FieldName);
                                    input.css("border", "");
                                    errInput.text("");
                                });

                                /*Edit*/
                                $(document).on("click", ".Edit" + table + rowId, function () {
                                    var hiddenTableCols = true;
                                    var inputVal = true;
                                    var row = $(this).closest("tr");
                                    $.each(jsonObject, function (field) {
                                        if (jsonObject[field].TableCols == "11" || (jsonObject[field].CodeIdac != null)) {
                                            hiddenTableCols &= false;
                                        } else {
                                            hiddenTableCols = true;
                                        }
                                        if (field > 0 && jsonObject[field].FieldType != "Container") {
                                            var input = $("#" + jsonObject[field].FieldName);
                                            if (input.val() != "") {
                                                inputVal = false;
                                            }
                                        }
                                    });

                                    function EditingHiddenCols() {
                                        row.addClass("CheckTableClass");
                                        $("#addButtons" + fieldName).show();
                                        var tblDynamicRows = $("#" + tableName + " tr");
                                        $.each(tblDynamicRows, function (field) {
                                            tblDynamicRows[field].bgColor = "";
                                            //var editDiv = $(".editButton");
                                            //if (typeof editDiv[0] != "undefined") {
                                            //    if (editDiv[0].innerHTML == "") {
                                            //        editDiv[0].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                                            //    }
                                            //}
                                        });

                                        for (var i = 0; i < tblDynamicRows.length; i++) {
                                            $("#" + tableName + " tr").find(".editButton")[i].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                                        }
                                        $(".editButton").show();
                                        $(document).find(".deleteButton").show();
                                        $.each(jsonObject, function (field) {
                                            $("td", row).each(function (column) {
                                                row[0].bgColor = "#eef5ff";

                                                if (jsonObject[field].FieldType == "UtcLabel") {
                                                    calculateUTC($("#" + jsonObject[field].FieldName));
                                                }

                                                if (jsonObject[field].FieldType != "Serial" && jsonObject[field].FieldType != "UtcLabel") {

                                                    //if (jsonObject[field].FieldType != "UtcLabel")
                                                    var input = $("#" + jsonObject[field].FieldName);
                                                    if (column > 0) {
                                                        if (row.find("#" + jsonObject[field].FieldName + "Input" + rowId)[0].id == jsonObject[field].FieldName + "Input" + rowId) {

                                                            if (jsonObject[field].FieldType == "Text") {
                                                                input[0].value = row.find("#" + jsonObject[field].FieldName + "Input" + rowId)[0].innerText;
                                                                return false;
                                                            }
                                                            else if (jsonObject[field].FieldType == "Code") {
                                                                var option = row.find("#" + jsonObject[field].FieldName + "Input" + rowId + " :selected")[0].innerText;
                                                                var selectField = document.getElementById(jsonObject[field].FieldName);
                                                                for (var i = 0; i < selectField.length; i++) {
                                                                    if (selectField.options[i].text != "") {
                                                                        if (selectField.options[i].text == option) {
                                                                            selectField.selectedIndex = i;
                                                                            return false;
                                                                            break;
                                                                        }

                                                                    } else if (option == "") {
                                                                        selectField.selectedIndex = 0;
                                                                    }
                                                                }
                                                            }
                                                            else if (jsonObject[field].FieldType == "Date") {
                                                                input[0].value = row.find("#" + jsonObject[field].FieldName + "label" + rowId)[0].innerText;
                                                                $("#" + jsonObject[field].FieldName).datepicker("setDate", row.find("#" + jsonObject[field].FieldName + "label" + rowId)[0].innerText);
                                                                return false;
                                                            }
                                                            else if (jsonObject[field].FieldType == "Container") {
                                                                return "";
                                                            }
                                                            else {
                                                                input[0].value = row.find("#" + jsonObject[field].FieldName + "label" + rowId)[0].innerText;
                                                                return false;
                                                            }
                                                        }
                                                    }
                                                }
                                            });
                                        });

                                        $("#addButtons" + fieldName)[0].innerHTML = '<a href="javascript:;" class="Update' + table + rowId + ' updateButton"><i class="bi bi-check2-square px-3"></i></a><a class="Cancel' + table + rowId + ' cancelButton" href="javascript:;"><i class="bi bi-x-circle-fill px-3"></i></a>';
                                        row.find(".Delete" + table + rowId).hide();

                                        $("#Save" + table).hide();
                                        var editButton = row.find(".Edit" + table + rowId);
                                        editButton[0].innerHTML = '';
                                    }
                                    if (hiddenTableCols == false) {
                                        if (inputVal == false) {

                                            $.confirm({
                                                title: 'Confirm!',
                                                type: 'blue',
                                                content: "Do you wish to overwrite the existing " + FieldLabel + "?",
                                                buttons: {
                                                    Yes: {
                                                        text: 'Yes',
                                                        btnClass: 'btn-blue',
                                                        action: function () {
                                                            EditingHiddenCols();
                                                        }
                                                    },
                                                    somethingElse: {
                                                        text: 'No',
                                                        btnClass: 'btn-blue',
                                                        action: function () {

                                                        }
                                                    },
                                                }
                                            });
                                        } else {
                                            EditingHiddenCols();
                                        }

                                    }
                                    else {
                                        var row = $(this).closest("tr");
                                        $("td", row).each(function (column) {
                                            var label = $(this).find(".label" + table + rowId);
                                            var SelectLabel = $(this).find(".SelectLabel" + table + rowId);
                                            var input = $(this).find(".text" + table + rowId);
                                            var Select = $(this).find(".SelectText" + table + rowId);
                                            if (column == 2) {
                                                row.addClass("CheckTableClass");
                                                row.find(".Update" + table + rowId).css("color", "red");
                                                row.find(".Cancel" + table + rowId).css("color", "red");
                                            }
                                            var UnknownCbox = $(this).find(".UnknownCbox" + table + rowId);
                                            var UnknownLabel = $(this).find(".UnknownLabel" + table + rowId);

                                            input.show();
                                            Select.show();
                                            UnknownCbox.show();
                                            UnknownLabel.show();

                                            label.hide();
                                            SelectLabel.hide();

                                        });
                                        row.find(".Update" + table + rowId).show();
                                        row.find(".Cancel" + table + rowId).show();
                                        row.find(".Delete" + table + rowId).hide();
                                        $(this).hide();
                                    }

                                });
                                /*Update*/
                                $(document).on("click", ".Update" + table + rowId, async function () {

                                    if (addRowClicked == true)
                                        return false;

                                    addRowClicked = true;

                                    var hiddenTableCols = true;
                                    var inputVal = true;

                                    $.each(jsonObject, function (field) {
                                        if (jsonObject[field].TableCols == "11" || jsonObject[field].CodeIdac != null) {
                                            hiddenTableCols &= false;
                                        } else {
                                            hiddenTableCols = true;
                                        }
                                        if (field > 0 && jsonObject[field].FieldType != "Container") {
                                            var input = $("#" + jsonObject[field].FieldName);
                                            if (input.val() != "") {
                                                inputVal = false;
                                            }
                                        }
                                    });

                                    if (hiddenTableCols == false) {
                                        var row = $(".Update" + table + rowId).closest("tr");
                                        row.removeClass("CheckTableClass");
                                        var tblDynamicRows = $("#" + tableName + " tr");

                                        $.each(jsonObject, function (field) {
                                            var jsonFields = jsonObject[field];
                                            var input = $("#" + jsonFields.FieldName);
                                            $("td", row).each(function (column) {
                                                row[0].bgColor = "";
                                                if (jsonFields.FieldType != "Serial" && jsonFields.FieldType != "UtcLabel") {
                                                    if (column > 0) {
                                                        if (row.find("#" + jsonFields.FieldName + "Input" + rowId)[0].id == jsonFields.FieldName + "Input" + rowId) {
                                                            if (jsonFields.FieldType == "Text") {
                                                                row.find("#" + jsonFields.FieldName + "Input" + rowId)[0].innerText = input[0].value;
                                                                row.find("#" + jsonFields.FieldName + "label" + rowId)[0].innerText = input[0].value;
                                                                return false;
                                                            }
                                                            else if (jsonFields.FieldType == "Code") {
                                                                row.find("#" + jsonFields.FieldName + "label" + rowId)[0].innerText = $("#" + jsonFields.FieldName + " :selected")[0].innerText;
                                                                row.find("#" + jsonFields.FieldName + "span" + rowId)[0].innerText = $("#" + jsonFields.FieldName + " :selected").val();
                                                                var option = $("#" + jsonFields.FieldName + " :selected")[0].innerText;
                                                                var selectField = document.getElementById(jsonFields.FieldName + "Input" + rowId);
                                                                for (var i = 0; i < selectField.length; i++) {
                                                                    if (selectField.options[i].text != "") {
                                                                        if (selectField.options[i].text == option) {
                                                                            selectField.selectedIndex = i;
                                                                            return false;
                                                                            break;
                                                                        } else if (option == "") {
                                                                            selectField.selectedIndex = 0;
                                                                        }

                                                                    }
                                                                }
                                                            }
                                                            else if (jsonFields.FieldType == "Container") {
                                                                var addedValue = "";
                                                                var jsonObject1 = JSON.parse((itemValue).replaceAll('¿', '"'));
                                                                $.each(jsonObject1, function (field) {
                                                                    if (jsonObject1[field].TableCols.toString().length > 2) {
                                                                        if (jsonObject1[field].TableCols == jsonFields.Idac.toString().substring(1, 4)) {
                                                                            if (jsonObject1[field].FieldType != "Code") {
                                                                                if ($("#" + jsonObject1[field].FieldName).val() != "") {
                                                                                    addedValue += $("#" + jsonObject1[field].FieldName).val() + ", ";
                                                                                }
                                                                            } else {
                                                                                if ($("#" + jsonObject1[field].FieldName + " :selected").text() != "") {
                                                                                    addedValue += $("#" + jsonObject1[field].FieldName + " :selected").text().split(":")[1].trim() + ", ";
                                                                                }
                                                                            }
                                                                        }
                                                                    }
                                                                });

                                                                if (addedValue.length > 0) {
                                                                    addedValue = addedValue.trim();
                                                                    addedValue = addedValue.substring(0, addedValue.length - 1);
                                                                }
                                                                row.find("#" + jsonFields.FieldName + "Input" + rowId)[0].innerText = addedValue;
                                                                row.find("#" + jsonFields.FieldName + "label" + rowId)[0].innerText = addedValue;
                                                                return false;
                                                            }
                                                            else {
                                                                row.find("#" + jsonFields.FieldName + "Input" + rowId)[0].innerText = input[0].value;
                                                                row.find("#" + jsonFields.FieldName + "label" + rowId)[0].innerText = input[0].value;
                                                                return false;
                                                            }
                                                        }

                                                    }
                                                }
                                            });
                                            if (jsonFields.FieldType != "Serial" || jsonFields.FieldType != "Container") {
                                                input.val("");
                                            }
                                        });
                                        $("#Save" + table).show();
                                        $("#addButtons" + fieldName).hide();
                                        var editButton = row.find(".Edit" + table + rowId);
                                        editButton[0].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                                        row.find(".Delete" + table + rowId).show();
                                    }
                                    else {

                                        replaceReason();

                                        var blnEditPass = true;
                                        var ReferExist = false;
                                        var referUpdateValidations1 = true;
                                        var referUpdateValidations2 = true;
                                        var CNumExist = true;
                                        var IntIdExist = true;
                                        var UpdateResult = true;
                                        var CheckCardnumber = true;
                                        var CheckReferrepeat = true;
                                        var blnPass1 = true;

                                        $.each(jsonObject, function (field) {
                                            var errInput = $("#err" + jsonObject[field].FieldName + "Input" + rowId);
                                            var editInput = $("#" + jsonObject[field].FieldName + "Input" + rowId);

                                            if (jsonObject[field].FieldLabel != "#" && typeof $("#" + jsonObject[field].FieldName + "Input" + rowId)[0] != "undefined") {
                                                if (editInput.val().trim() != "") {
                                                    blnEditPass = false;
                                                } else {
                                                    blnEditPass &= true;
                                                }

                                                if (editInput.val() == "") {
                                                    editInput.css("border", "");
                                                    errInput.text("");
                                                }
                                            }
                                            if (jsonObject[field].FieldName == "ReferCode" || jsonObject[field].FieldName == "ReferCard" || jsonObject[field].FieldName == "InternalId") {
                                                ReferExist = true;
                                            }

                                            if (ReferExist) {
                                                if (rowId != 1) {
                                                    if ($("#ReferCodeInput" + rowId).val() != "") {
                                                        if ($("#ReferCodeInput" + rowId + " :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCodeInput" + rowId + " :selected").text().split(":")[1].trim() == "Replace") {
                                                            referUpdateValidations1 = false;
                                                        }
                                                    }
                                                }

                                                if (rowId == 1) {
                                                    if ($("#ReferCodeInput" + rowId).val() != "") {
                                                        if ($("#ReferCodeInput" + rowId + " :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCodeInput" + rowId + " :selected").text().split(":")[1].trim() == "Replace") {
                                                            if ($("#InternalIdInput" + rowId).val() != "") {
                                                                referUpdateValidations2 = false;
                                                            }
                                                        }
                                                    }
                                                }

                                            }
                                            if (referUpdateValidations1) {
                                                var input = $("#" + jsonObject[field].FieldName + "Input" + rowId);
                                                var errInput = $("#err" + jsonObject[field].FieldName + "Input" + rowId);
                                                input.css("border", "");
                                                errInput.text("");
                                            }
                                            if (referUpdateValidations2) {
                                                var input = $("#InternalIdInput" + rowId);
                                                var errInput = $("#errInternalIdInput" + rowId);
                                                input.css("border", "");
                                                errInput.text("");
                                            }
                                        });
                                        if (blnEditPass == false) {
                                            UpdateResult &= await eval(ValidateRowEditTable(rowId, table));
                                            if (UpdateResult) {
                                                if (ReferExist) {
                                                    if ($("#ReferCardInput" + rowId).val().trim() != "") {
                                                        CNumExist = await eval(isCardNumberExists($("#ReferCardInput" + rowId), $("#errReferCardInput" + rowId)));
                                                        if (CNumExist) {
                                                            CheckCardnumber = CheckCardNumber("ReferCardInput" + rowId, "ReferCodeInput" + rowId, "CardNumber");
                                                        }
                                                    }
                                                    if ($("#InternalIdInput" + rowId).val().trim() != "") {
                                                        IntIdExist = await eval(isInternalIdExists($("#InternalIdInput" + rowId), $("#errInternalIdInput" + rowId)));
                                                    }
                                                    if (IntIdExist && CNumExist) {
                                                        CheckReferrepeat = CheckReferRepeat("ReferCardInput" + rowId, "InternalIdInput" + rowId, tableName);
                                                    }
                                                }
                                            }

                                            if (UpdateResult) {
                                                if (referUpdateValidations1) {
                                                    if (referUpdateValidations2) {

                                                        if (CNumExist) {
                                                            if (IntIdExist && CheckCardnumber && CheckReferrepeat) {
                                                                var row;
                                                                if (table.indexOf("Refer") > -1) {
                                                                    row = $(this).closest("tr")
                                                                } else {
                                                                    row = $("#" + tableName + " tr").closest("tr");
                                                                }
                                                                $("td", row).each(function (column) {
                                                                    var Label = $(this).find(".label" + table + rowId);
                                                                    var Link = $(this).find(".link" + table + rowId);
                                                                    var SelectLabel = $(this).find(".SelectLabel" + table + rowId);
                                                                    var Text = $(this).find(".text" + table + rowId);
                                                                    var Select = $(this).find(".SelectText" + table + rowId + " :selected");
                                                                    var span = $(this).find('span:first');
                                                                    span.text(Select.val());

                                                                    if (column == 2) {
                                                                        row.removeClass("CheckTableClass");
                                                                    }
                                                                    if ((typeof Label[0] != "undefined" ? Label[0].className.indexOf("Refer") > -1 : false)) {
                                                                        if (column == 2 || column == 3) {
                                                                            Label.html('<a id="' + Label[0].firstChild.id + '" class="link' + table + rowId + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'FASViewCard/Index/' + Text.val() + '\',\'_blank\');" >' + Text.val() + '</a >');
                                                                        } else {
                                                                            Label.html(Text.val());
                                                                        }
                                                                    } else {
                                                                        Label.html(Text.val());
                                                                    }

                                                                    if (Select.text() != "") {
                                                                        var SelectText = "";
                                                                        if (Select.text().split(":")[0].trim() == Select.text().split(":")[1].trim()) {
                                                                            SelectText = Select.text().split(":")[1].trim();
                                                                        } else {
                                                                            SelectText = Select.text();
                                                                        }
                                                                    }
                                                                    SelectLabel.html(SelectText);
                                                                    var UnknownCbox = $(this).find(".UnknownCbox" + table + rowId);
                                                                    var UnknownLabel = $(this).find(".UnknownLabel" + table + rowId);

                                                                    Label.show();
                                                                    SelectLabel.show();
                                                                    UnknownCbox.hide();
                                                                    UnknownLabel.hide();
                                                                    Text.hide();
                                                                    $(this).find(".SelectText" + table + rowId).hide();
                                                                });
                                                                row.find(".Edit" + table + rowId).show();
                                                                row.find(".Cancel" + table + rowId).hide();
                                                                row.find(".Delete" + table + rowId).show();
                                                                row.find(".Update" + table + rowId).hide();

                                                            }
                                                        }
                                                    }
                                                    else {
                                                        $("#errInternalIdInput" + rowId).addClass("badge bg-danger text-wrap");
                                                        $("#errInternalIdInput" + rowId).css("width", "14rem");
                                                        $("#errInternalIdInput" + rowId).text("Refer ID must not be populated if Refer Code is REPLACE or DESTROY");
                                                        $("#InternalIdInput" + rowId).css("border", "2px solid red");
                                                    }
                                                }
                                                else {
                                                    $("#errReferCodeInput" + rowId).addClass("badge bg-danger text-wrap");
                                                    $("#errReferCodeInput" + rowId).css("width", "14rem");
                                                    $("#errReferCodeInput" + rowId).text("Additional Refer Codes cannot be REPLACE or DESTROY");
                                                    $("#ReferCodeInput" + rowId).css("border", "2px solid red");
                                                }
                                            }
                                        }
                                        else {
                                            $.alert({
                                                title: 'Alert!',
                                                content: 'Fields should not be empty!',
                                                buttons: {
                                                    tryAgain: {
                                                        text: 'Ok',
                                                        btnClass: 'btn-blue',
                                                    }
                                                }
                                            });
                                        }
                                    }
                                    addRowClicked = false;
                                });
                                //Delete
                                $(document).on("click", ".Delete" + table + rowId, function () {

                                    replaceReason();

                                    var row = $(this).closest("tr");

                                    $.confirm({
                                        title: 'Confirm!',
                                        type: 'red',
                                        content: "Are you sure to delete this row?",
                                        buttons: {
                                            Yes: {
                                                text: 'Yes',
                                                btnClass: 'btn-red',
                                                action: function () {
                                                    row.remove();
                                                    //for (var i = 0; i < tblDynamic[0].rows.length; i++) {
                                                    //    tblDynamic[0].rows[i].cells[0].innerHTML = '<span class="label" style="color: black; font-family: Arial; font-size: 10pt; ' +
                                                    //        'font-weight: normal">' + (i + 1) + '</span>';
                                                    //}
                                                    for (var i = 0; i < tblDynamic[0].rows.length; i++) {
                                                        $("#" + tableName + " tr").find(".SerialId")[i].innerHTML = (i + 1);
                                                    }
                                                }
                                            },
                                            somethingElse: {
                                                text: 'No',
                                                btnClass: 'btn-blue',
                                                action: function () {

                                                }
                                            },
                                        }
                                    });

                                });
                                //Cancel
                                $(document).on("click", ".Cancel" + table + rowId, function () {

                                    var hiddenTableCols = true;
                                    var inputVal = true;
                                    $.each(jsonObject, function (field) {
                                        if (jsonObject[field].TableCols == "11" || jsonObject[field].CodeIdac != null) {
                                            hiddenTableCols &= false;
                                        } else {
                                            hiddenTableCols = true;
                                        }

                                    });
                                    if (hiddenTableCols == false) {
                                        var row = $(".Cancel" + table + rowId).closest("tr");
                                        row[0].bgColor = "";
                                        row.removeClass("CheckTableClass");
                                        $.each(jsonObject, function (field) {
                                            if (field > 0 && jsonObject[field].FieldType != "Container") {
                                                var input = $("#" + jsonObject[field].FieldName);
                                                if (input != "") {
                                                    input[0].value = "";
                                                }
                                            }
                                            $(".updateButton").hide();
                                            $(".cancelButton").hide();
                                            $(".Delete" + table + rowId).show();
                                            $("#Save" + table).show();
                                            $(".Edit" + table + rowId).show();
                                            $(".Edit" + table + rowId)[0].innerHTML = '<i class="bi bi-pencil-square px-3"></i>';
                                        });
                                    } else {
                                        var row = $(this).closest("tr");
                                        $("td", row).each(function (column) {
                                            var span = $(this).find(".label" + table + rowId);
                                            var select = $(this).find(".SelectLabel" + table + rowId);
                                            var input = $(this).find(".text" + table + rowId);

                                            if (column == 2) {
                                                row.removeClass("CheckTableClass");
                                            }

                                            var SelectText = $(this).find(".SelectText" + table + rowId);
                                            if (SelectText.length > 0) {
                                                var spanText = $(this).find("span:first").text();
                                                for (var i = 0; i < SelectText[0].options.length; i++) {
                                                    if (SelectText[0].options[i].value == spanText) {
                                                        SelectText[0].options[i].selected = true;
                                                        break;
                                                    }
                                                }
                                            }

                                            var UnknownCbox = $(this).find(".UnknownCbox" + table + rowId);
                                            var UnknownLabel = $(this).find(".UnknownLabel" + table + rowId);

                                            if (span.text() != "Unknown") {
                                                input.removeAttr("disabled");
                                                UnknownCbox.prop('checked', false);
                                            } else {
                                                input.attr("disabled", "disabled");
                                                UnknownCbox.prop('checked', true);
                                            }

                                            input.val(span.text());
                                            $(this).find(".errmessage").text("");
                                            input.css("border", "");
                                            SelectText.css("border", "");
                                            span.show();
                                            select.show();
                                            UnknownCbox.hide();
                                            UnknownLabel.hide();
                                            input.hide();
                                            $(this).find(".SelectText" + table + rowId).hide();

                                        });
                                        row.find(".Edit" + table + rowId).show();
                                        row.find(".Update" + table + rowId).hide();
                                        row.find(".Delete" + table + rowId).show();
                                        $(this).hide();
                                    }
                                });

                            }
                        }
                    }
                    else {
                        $("#errInternalId").addClass("badge bg-danger text-wrap");
                        $("#errInternalId").css("width", "14rem");
                        $("#errInternalId").text("Refer ID must not be populated if Refer Code is REPLACE or DESTROY");
                        $("#InternalId").css("border", "2px solid red");
                    }
                }
                else {
                    $("#errReferCode").addClass("badge bg-danger text-wrap");
                    $("#errReferCode").css("width", "14rem");
                    $("#errReferCode").text("Additional Refer Codes cannot be REPLACE or DESTROY");
                    $("#ReferCode").css("border", "2px solid red");
                }
                /* }*/
            }
        }
    }
    else {
        $.alert({
            title: 'Alert!',
            content: 'Fields should not be empty!',
            buttons: {
                tryAgain: {
                    text: 'Ok',
                    btnClass: 'btn-blue',
                }
            }
        });
    }
    addRowClicked = false;
}

function CheckReferDetail(fieldName, tableName) {
    var referValidations1 = true;
    var referValidations2 = true;
    var isReferExist = false;
    if (fieldName == "ReferCode" || fieldName == "ReferCard" || fieldName == "InternalId") {
        if (fieldName == "ReferCode") {
            if ($("#" + tableName + " tr").length >= 1) {
                if ($("#ReferCode").val() != "") {
                    if ($("#ReferCode :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCode :selected").text().split(":")[1].trim() == "Replace") {
                        referValidations1 = false;
                    }
                }
            }
        }
        if (fieldName == "ReferCode") {
            if ($("#" + tableName + " tr").length < 1) {
                if ($("#ReferCode").val() != "") {
                    if ($("#ReferCode :selected").text().split(":")[1].trim() == "Destroy" || $("#ReferCode :selected").text().split(":")[1].trim() == "Replace") {
                        if ($("#InternalId").val() != "") {
                            referValidations2 = false;
                        }
                    }
                }
            }
        }
        if (referValidations1) {
            var input = $("#" + fieldName);
            var errInput = $("#err" + fieldName);
            input.css("border", "");
            errInput.text("");
        }
        if (referValidations2) {
            var input = $("#InternalId");
            var errInput = $("#errInternalId");
            input.css("border", "");
            errInput.text("");
        }
        isReferExist = true;
    }
    return {
        Validations1: referValidations1,
        Validations2: referValidations2,
        ReferExist: isReferExist
    }
}

function CreateDynamicTableRows(rowData, rowId, fieldId, table, itemValue) {
    itemData = rowData[fieldId];
    var division = CreateDynamicTableRowsDiv(itemData, itemData.FieldName, itemData.FieldType, itemData.DropdownValues, rowId, rowData, fieldId, itemData.DBDataType, table, itemData.TableValues, itemValue);
    return division;
}

function CreateDynamicTableRowsDiv(itemData, fieldName, fieldType, dropDownValues, rowId, rowdata, fieldId, dBDataType, table, subTableValues, itemValue) {
    var dataType = "";
    var controlType = "";

    var jsonObject = JSON.parse((itemValue).replaceAll('¿', '"'));

    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Alph":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        case "Radio":
            dataType = "radio";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
            break;
    }

    var fieldLength = "";
    if (fieldName.indexOf("Cusip") > -1 || fieldName.indexOf("Description") > -1) {
        if (itemData.FieldLength.trim() == 9 || itemData.FieldLength.trim() == 75) {
            fieldLength = itemData.FieldLength.trim();
        }
    }
    if (fieldType == "Serial") {
        return '<td>' +
            '<label class="SerialId" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + rowId + '</label>' +
            '<input id="' + fieldName + 'label' + rowId + '" value="' + rowId + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Radio") {
        return "";
    }
    else if (fieldType == "Code") {
        var options = "";

        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + ($("#" + fieldName).val() == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';

        });

        var fieldText = "";
        if ($("#" + fieldName + " :selected").text() != "") {
            if ($("#" + fieldName + " :selected").text().split(":")[0].trim() == $("#" + fieldName + " :selected").text().split(":")[1].trim()) {
                fieldText = $("#" + fieldName + " :selected").text().split(":")[1].trim();
            } else {
                fieldText = $("#" + fieldName + " :selected").text();
            }
        }

        return '<td' + ((itemData.TableCols == true || itemData.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'span' + rowId + '" style="display:none" class="SelectSpan' + table + rowId + '">' + $("#" + fieldName).val() + '</span>' +
            '<div id="' + fieldName + 'label' + rowId + '" class="SelectLabel' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldText + '</div>' +
            '<select style="display:none" id="' + fieldName + 'Input' + rowId + '" class="SelectText' + table + rowId + ' form-select input-field w-auto checkClass" >' +
            '<option></option>' +
            options +
            '</select>' +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Search") {
        return '<td' + ((itemData.TableCols == true || itemData.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'label' + rowId + '"  class="" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName).val() + '</span>' +
            '<input id="' + fieldName + 'Input' + rowId + '" type="' + dataType + '" value="' + $("#" + fieldName).val() + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Container") {
        var addedValue = "";
        $.each(jsonObject, function (field) {
            if (jsonObject[field].TableCols.toString().length > 2) {
                if (jsonObject[field].TableCols == itemData.Idac.toString().substring(1, 4)) {
                    if (jsonObject[field].FieldType != "Code") {
                        if ($("#" + jsonObject[field].FieldName).val() != "") {
                            addedValue += $("#" + jsonObject[field].FieldName).val() + ", ";
                        }
                    } else {
                        if ($("#" + jsonObject[field].FieldName + " :selected").text() != "") {
                            addedValue += $("#" + jsonObject[field].FieldName + " :selected").text().split(":")[1].trim() + ", ";
                        }
                    }

                }
            }
        });

        if (addedValue.length > 0) {
            addedValue = addedValue.trim();
            addedValue = addedValue.substring(0, addedValue.length - 1);
        }

        return '<td' + ((itemData.TableCols == true || itemData.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span class="label' + table + rowId + '" id="' + fieldName + 'label' + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + addedValue + '</span>' +
            '<textarea id="' + fieldName + 'Input' + rowId + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + table + rowId + ' form-control input-field checkClass" type="' + dataType + '" value="' + addedValue + '" style="display:none">' +
            '' + addedValue + '' +
            '</textarea>' +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Alph" || fieldType == "Date" || fieldType == "Time" || fieldType == "Deci") {

        if (fieldType == "Deci") {
            if ($("#" + fieldName).val() != "" && $("#" + fieldName).val() != "Unknown") {
                if ($("#" + fieldName).val().toString().split(".").length == 1) {
                    $("#" + fieldName).value = parseFloat($("#" + fieldName).val()).toFixed(1);
                } else {
                    $("#" + fieldName).value = $("#" + fieldName).val();
                }
            }
        }

        var colValue = "";
        colValue = '<td' + ((itemData.TableCols == true || itemData.TableCols == "10") ? '' : ' style="display:none;"') + '>';
        colValue += (itemData.LabelSuffix != null ? '<div class="input-group">' : '');
        if (fieldName == "InternalId") {
            colValue += '<span class="label' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal"><a id="' + fieldName + 'label' + rowId + '" class="link' + table + rowId + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'FASViewCard/Index/' + $("#" + fieldName).val() + '\',\'_blank\');">' + $("#" + fieldName).val() + '</a></span>';//<a href="' + viewModel["Refer"][column]["ReferCard"] + ' " target="_blank">' + viewModel["Refer"][column]["ReferCard"] + '</a> 
        } else if (fieldName == "ReferCard") {
            colValue += '<span class="label' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal"><a id="' + fieldName + 'label' + rowId + '" class="link' + table + rowId + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'ReleasedCard/ViewCard/' + $("#" + fieldName).val() + '\',\'_blank\');">' + $("#" + fieldName).val() + '</a></span>';//<a href="' + viewModel["Refer"][column]["ReferCard"] + ' " target="_blank">' + viewModel["Refer"][column]["ReferCard"] + '</a> 
        }
        else {
            colValue += '<span id="' + fieldName + 'label' + rowId + '" class="label' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName).val() + '</span>';
        }

        return colValue +
            //'<span class="label' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName).val() + '</span>' +
            '<input id="' + fieldName + 'Input' + rowId + '" name="' + fieldName + 'Input' + rowId + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + table + rowId + ' form-control checkClass input-field' +
            (dataType == "date" ? ' dateclass datepickerDynamic' : '') + '" type="' + (dataType == "date" ? 'text' : dataType) + '" value="' + $("#" + fieldName).val() + '" ' +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY " data-date-format="mm-dd-yyyy"' : '') + ' style="display:none"' +
            (fieldType == "Deci" ? ($("#" + fieldName).val() == "Unknown" ? 'disabled' : '') : '') +
            (dBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') +
            '/>' +
            (itemData.LabelSuffix != null ? ((itemData.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field UnknownCbox' + table + rowId + '" style="display:none" ' + ($("#" + fieldName).val() == "Unknown" ? 'checked' : "") + ' onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + 'Input\',\'' + rowId + '\', this.value);" id="' + fieldName + "Input" + rowId + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" style="display:none" class="form-label UnknownLabel' + table + rowId + '">Unknown</label>' : '') : "") +
            (itemData.LabelSuffix != null ? '</div>' : '') +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Text") {
        var addedValue = $("#" + fieldName).val();
        $.each(rowdata, function (field) {
            if (field > fieldId) {
                if (rowdata[field].DisplayOnly == true) {
                    if ($("#" + rowdata[field].FieldName).val() != "") {
                        addedValue += (addedValue != "" ? ", " : "") + rowdata[field].FieldLabel;
                        if (rowdata[field].FieldType != "Label") {
                            addedValue += " " + $("#" + rowdata[field].FieldName).val() + " ";
                        }
                        addedValue += (rowdata[field].LabelSuffix != null ? rowdata[field].LabelSuffix : "");
                    }
                } else {
                    return false;
                }
            }
        });

        addedValue = addedValue.trim();

        return '<td' + ((itemData.TableCols == true || itemData.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'label' + rowId + '" class="label' + table + rowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + addedValue + '</span>' +
            '<textarea id="' + fieldName + 'Input' + rowId + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + table + rowId + ' form-control input-field checkClass" type="' + dataType + '" value="' + addedValue + '" style="display:none">' +
            '' + addedValue + '' +
            '</textarea>' +
            '<span id="err' + fieldName + 'Input' + rowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Table") {
        var rowData = "";
        rowData = '<td>' +
            '<div class="table-responsive" > ' +
            '<table id="' + fieldName + "WebGridSubTable" + rowId + '" class="table mb-0 subtable align-middle table-bordered">' +
            '<thead>' +
            '<tr class="CheckRow">';
        //'<th colspan="1" rowspan="2">#</th>';
        $.each(subTableValues, function (field) {
            if (subTableValues[field].TableCols == true) {
                rowData = rowData + '<th>' + subTableValues[field].FieldLabel.replaceAll("Select ", "") + '</th>';
            }

        });

        rowData = rowData +
            '<th> Actions</th ></tr></thead>';
        rowData = rowData +
            '<tbody id="' + fieldName + "SubTable" + rowId + 'Tbody"></tbody>';

        //Sub-table footer
        rowData = rowData +
            '<tfoot>' +
            '<tr>';

        $.each(subTableValues, function (field) {
            rowData = rowData +
                CreateSubTableField(rowId, subTableValues[field]);
        });
        var jsonValue = JSON.stringify(subTableValues).toString().replaceAll('"', '¿');
        rowData = rowData + '<td>' +
            '<a value="save" href="javascript:;" onclick = "AddSubTableData(' + rowId + ',\'' + fieldName + "WebGridSubTable" + rowId + '\',\'' + fieldName + "SubTable" + rowId + 'Tbody\', \'' + jsonValue + '\', \'' + fieldName + '\');" > <i class="bi bi-plus-square px-2"></i></a > ' +
            '</td>' +
            '</tr></tfoot>';

        rowData = rowData +
            //'</tr></tfoot>' +

            '</table>' +
            '</div>'
        '</td>';
        return rowData;
    }
}

function InsertTableRows(itemData, rowId, Value, rowName, itemValue) {
    var division = InsertTableRowsDiv(itemData, itemData.FieldType, itemData.DropdownValues, rowId, Value, rowName, itemValue);
    return division;
}

function InsertTableRowsDiv(item, fieldType, dropDownValues, rowId, Value, rowName, itemValue) {

    var jsonObject = JSON.parse((itemValue).replaceAll('¿', '"'));
    fieldName = item.FieldName;
    var dataType = "";
    var controlType = "";
    var data = Value;
    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Time":
            dateType = "time"
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Alph":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        default:
            dataType = "text";
            controlType = "input";
            break;
    }

    var fieldLength = "";
    if (item.DBDataType == "varchar" || item.DBDataType == "int") {
        fieldLength = item.FieldLength.trim();
    }

    if (fieldType == "Serial") {
        var colData = '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span class="SerialId" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + rowId + '</span>' +
            '<input id="' + fieldName + 'Input' + rowName + '" value="' + rowId + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>';
        colData += '</td>';
        return colData;
    }
    else if (fieldType == "Code") {
        var options = "";

        var selectedValue = "";
        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + (Value == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
            if (Value == dropDownValues[value].DataVal) {
                selectedValue = dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal;
            }

        });
        if (selectedValue != "") {
            if (selectedValue.split(":")[0].trim() == selectedValue.split(":")[1].trim()) {
                selectedValue = selectedValue.split(":")[1].trim();
            }
        }

        return '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'span' + rowName + '" style="display:none">' + Value + '</span>' +
            '<div id="' + fieldName + 'label' + rowName + '" class="SelectLabel' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + selectedValue + '</div>' +
            '<select style="display:none" id="' + fieldName + 'Input' + rowName + '" class="SelectText' + rowName + ' form-select input-field w-auto checkClass" >' +
            '<option></option>' +
            options +
            '</select>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Search") {

        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(Value);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (Value === null ? "" : Value);
        }
        return '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'label' + rowName + '" class="" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>' +
            /*'<input id="' + fieldName + 'Input" class="text form-control input-field" type="' + dataType + '" value="' + Value + '" style="display:none"/>' +*/
            '<input id="' + fieldName + 'Input' + rowName + '" type="' + dataType + '" value="' + fieldData + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Alph" || fieldType == "Date" || fieldType == "Deci" || fieldType == "Time") {

        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(Value);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(Value);
        } else {
            fieldData = (Value === null ? "" : Value);
        }

        if (item.LabelSuffix == "Unknown") {

            if (Value == parseFloat(-1)) {
                fieldData = "Unknown";
            }
            else {
                fieldData = fieldData;
            }
        }

        if (fieldType == "Deci") {
            if (fieldData != "" && fieldData != "Unknown") {
                if (fieldData.toString().split(".").length == 1) {
                    fieldData = fieldData.toFixed("1");
                } else {
                    fieldData = fieldData;
                }
            }
        }

        var colData = "";
        colData = '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>';
        colData += (item.LabelSuffix != null ? '<div class="input-group">' : '');
        if (fieldName == "InternalId") {
            colData += '<span class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal"><a id="' + fieldName + 'label' + rowName + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'FASViewCard/Index/' + fieldData + '\',\'_blank\');">' + fieldData + '</a></span>';//<a href="' + viewModel["Refer"][column]["ReferCard"] + ' " target="_blank">' + viewModel["Refer"][column]["ReferCard"] + '</a> 
        } else if (fieldName == "ReferCard") {
            colData += '<span class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal"><a id="' + fieldName + 'label' + rowName + '" href="javascript:;" onclick="window.open(\'' + baseURL + 'ReleasedCard/ViewCard/' + fieldData + '\',\'_blank\');">' + fieldData + '</a></span>';//<a href="' + viewModel["Refer"][column]["ReferCard"] + ' " target="_blank">' + viewModel["Refer"][column]["ReferCard"] + '</a> 
        }
        else {
            colData += '<span id="' + fieldName + 'label' + rowName + '" class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>';
        }

        colData +=
            '<input id="' + fieldName + 'Input' + rowName + '" name="' + fieldName + 'Input' + rowName + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + rowName + ' form-control input-field checkClass' +
            (dataType == "date" ? ' dateclass datepickerDynamic' : '') + '" type="' + (dataType == "date" ? 'text' : dataType) + '" value="' + fieldData + '" ' +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY " data-date-format="mm-dd-yyyy"' : '') + ' style="display:none"' +
            (fieldType == "Deci" ? fieldData == "Unknown" ? 'disabled' : '' : '') +
            (item.DBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') +
            '/>' +
            (item.LabelSuffix != null ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field UnknownCbox' + rowName + '" style="display:none" ' + (fieldData == "Unknown" ? 'checked' : "") + ' onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + 'Input\',\'' + rowName + '\', this.value);" id="' + fieldName + "Input" + rowName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" style="display:none" class="form-label UnknownLabel' + rowName + '">Unknown</label>' : '') : "");

        colData += '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            (item.LabelSuffix != null ? '</div>' : '') +
            '</td>';
        return colData;
    }
    else if (fieldType == "Radio" || fieldType == "Parent") {
        return "";
    }

    else if (fieldType == "Container") {
        var addedValue = "";
        $.each(jsonObject, function (field) {
            if (jsonObject[field].TableCols.toString().length > 2) {
                if (jsonObject[field].TableCols == item.Idac.toString().substring(1, 4)) {
                    if (jsonObject[field].FieldType != "Code") {
                        if ($("#" + jsonObject[field].FieldName).val() != "") {
                            addedValue += $("#" + jsonObject[field].FieldName).val() + ", ";
                        }
                    } else {
                        if ($("#" + jsonObject[field].FieldName + " :selected").text() != "") {
                            addedValue += $("#" + jsonObject[field].FieldName + " :selected").text().split(":")[1].trim() + ", ";
                        }
                    }
                }
            }
        });

        if (addedValue.length > 0) {
            addedValue = addedValue.trim();
            addedValue = addedValue.substring(0, addedValue.length - 1);
        }
        var fieldData = "";
        fieldData = (Value === null ? "" : Value);
        return '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'label' + rowName + '" class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>' +
            '<textarea id="' + fieldName + 'Input' + rowName + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + rowName + ' form-control input-field checkClass" type="' + dataType + '" value="' + addedValue + '" style="display:none">' +
            '' + addedValue + '' +
            '</textarea>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Text") {

        var fieldData = "";
        fieldData = (Value === null ? "" : Value);
        var colData = "";
        colData = '<td' + ((item.TableCols == true || item.TableCols == "10") ? '' : ' style="display:none;"') + '>' +
            '<span id="' + fieldName + 'label' + rowName + '" class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>' +
            '<textarea id="' + fieldName + 'Input' + rowName + '" class="text' + rowName + ' form-control input-field checkClass" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" type="' + dataType + '" value="' + fieldData + '" style="display:none">' +
            '' + fieldData + '' +
            '</textarea>';
        colData += '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
        return colData;

    }
    else if (dataType == "Table" || fieldType == "NTable") {
        var rowData = "";
        var table = item.FieldName + 'WebGrid';
        rowData = '<td>' +
            '<div class="table-responsive" > ' +
            '<table id="' + table + "SubTable" + rowId + '" class="table mb-0 subtable align-middle table-bordered">' +
            '<thead>' +
            '<tr class="CheckRow">';
        //'<th colspan="1" rowspan="2">#</th>';
        subTableValues = item.TableValues;
        $.each(subTableValues, function (field) {
            if (subTableValues[field].TableCols == true) {
                rowData = rowData + '<th>' + subTableValues[field].FieldLabel.replaceAll("Select ", "") + '</th>';
            }
        });

        rowData +=
            '<th> Actions</th ></tr></thead>';
        rowData +=
            '<tbody id="' + table + "SubTable" + rowId + 'Tbody">';
        tblDynamic = $("#" + fieldName + "WebGridTbody");

        $.each(data, function (field) { //viewModel[item.FieldName]
            rowData += "<tr class='SubTableRow CheckRow'>";
            var serialNum = data[field][item.TableValues[1].FieldName];
            var defaultValue = null;
            var rowName = table + "SubTable" + rowId + serialNum; // item.TableValues[0].FieldName + serialNum;
            $.each(item.TableValues, function (column) {
                var fieldValue = item.TableValues[column];
                //result += '                             <th>' + fieldValue.FieldLabel + '</th>'; 
                if (item.TableValues[column].DisplayOnly == false) {
                    if (fieldValue.FieldName == "BasisDefault") {
                        defaultValue = data[field][fieldValue.FieldName];
                    }
                    rowData += InsertSubTableRows(fieldValue, data[field][fieldValue.FieldName], data[field][fieldValue.FieldName], rowName, table + "SubTable" + rowId, serialNum); //, defaultValue
                }
            });
            //rowData += "</tr>";
            var subTableName = table + "SubTable" + rowId + serialNum;
            rowData = rowData + '<td>' +
                '<a class="EditInit' + rowName + '" href="javascript:;"> <i class="bi bi-pencil-square px-3"></i></a>' +
                '<a class="DeleteInit' + rowName + '" id="Delete' + rowName + '" href="javascript:;"><i class="bi bi-trash px-3"></i></a>' +
                '<a href="javascript:;" class="UpdateInit' + rowName + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                '<a class="CancelInit' + rowName + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>' +
                '</td></tr>';
            /*Edit*/
            //$(".Edit" + subTableName).on("click", function () { 
            $(document).on("click", ".EditInit" + subTableName, function () {
                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var label = $(this).find(".label" + subTableName);
                    var SelectLabel = $(this).find(".SelectLabel" + subTableName);
                    var input = $(this).find(".text" + subTableName);
                    var Select = $(this).find(".SelectText" + subTableName);

                    if (column == 2) {
                        //inputClass.classList.add("tableClassOpen");
                        row.addClass("CheckTableClass");
                        //$("#tableClassName").val("table" + item.FieldName);
                        row.find(".UpdateInit" + subTableName).css("color", "red");
                        row.find(".CancelInit" + subTableName).css("color", "red");
                        //selectClass.classList.add("tableClassOpen");
                    }

                    var UnknownCbox = $(this).find(".UnknownCbox" + subTableName);
                    var UnknownLabel = $(this).find(".UnknownLabel" + subTableName);

                    input.show();
                    Select.show();
                    UnknownCbox.show();
                    UnknownLabel.show();
                    label.hide();
                    SelectLabel.hide();
                });
                row.find(".UpdateInit" + subTableName).show();
                row.find(".CancelInit" + subTableName).show();
                row.find(".DeleteInit" + subTableName).hide();
                $(this).hide();
            });
            /*Update*/
            $(document).on("click", ".UpdateInit" + subTableName, async function () {
                //$(".Update" + subTableName).on("click", function () {
                var blnEditPass = true;
                var UpdateResult = true;
                var jsonObject = item.TableValues;
                $.each(jsonObject, function (field) {

                    var errInput = $("#err" + jsonObject[field].FieldName + "Input" + subTableName);
                    var editInput = $("#" + jsonObject[field].FieldName + "Input" + subTableName);
                    //if (editInput.val() == "" && (jsonObject[field].TableCols != '10')) {
                    //    blnEditPass = false;
                    //}
                    if (jsonObject[field].FieldLabel != "#" && typeof $("#" + jsonObject[field].FieldName + "Input" + subTableName)[0] != "undefined") {
                        if (editInput.val().trim() != "") {
                            blnEditPass = false;
                        } else {
                            blnEditPass &= true;
                        }

                        if (editInput.val() == "") {
                            editInput.css("border", "");
                            errInput.text("");
                        }
                    }
                });
                if (blnEditPass == false) {
                    UpdateResult &= await eval(ValidateRowEditSubTable(subTableName, table + "SubTable" + rowId, rowId));

                    if (UpdateResult) {

                        var row = $(this).closest("tr");
                        $("td", row).each(function (column) {
                            var Label = $(this).find(".label" + subTableName);
                            var SelectLabel = $(this).find(".SelectLabel" + subTableName);
                            var Text = $(this).find(".text" + subTableName);
                            var Select = $(this).find(".SelectText" + subTableName + " :selected");
                            var span = $(this).find('span:first');
                            var SelectText = $(this).find(".SelectText" + subTableName);
                            if (column == 2) {
                                row.removeClass("CheckTableClass");
                            }

                            span.text(Select.val());
                            Label.html(Text.val());
                            SelectLabel.html(Select.text());

                            var UnknownCbox = $(this).find(".UnknownCbox" + subTableName);
                            var UnknownLabel = $(this).find(".UnknownLabel" + subTableName);

                            $(this).find(".errmessage").text("");
                            Text.css("border", "");
                            SelectText.css("border", "");

                            Label.show();
                            SelectLabel.show();
                            UnknownCbox.hide();
                            UnknownLabel.hide();
                            Text.hide();
                            $(this).find(".SelectText" + subTableName).hide();
                        });
                        row.find(".EditInit" + subTableName).show();
                        row.find(".CancelInit" + subTableName).hide();
                        row.find(".DeleteInit" + subTableName).show();
                        $(this).hide();
                    }
                }
                else {
                    $.alert({
                        title: 'Alert!',
                        content: 'Fields should not be empty!',
                        buttons: {
                            tryAgain: {
                                text: 'Ok',
                                btnClass: 'btn-blue',
                            }
                        }
                    });
                }
            });
            $(document).on("click", ".DeleteInit" + subTableName, function () {

                var row = $(this).closest("tr");
                var tblDynamic = $("#" + table + "SubTable" + rowId + 'Tbody');
                var tableName = $("#" + table + "SubTable" + rowId);
                $.confirm({
                    title: 'Confirm!',
                    type: 'red',
                    content: "Are you sure to delete this row?",
                    buttons: {
                        Yes: {
                            text: 'Yes',
                            btnClass: 'btn-red',
                            action: function () {
                                row.remove();
                                for (var i = 0; i < tblDynamic[0].rows.length; i++) {
                                    $("#" + table + "SubTable" + rowId + 'Tbody tr').find(".SubTableSerialId")[i].innerHTML = (i + 1);

                                }
                            }
                        },
                        somethingElse: {
                            text: 'No',
                            btnClass: 'btn-blue',
                            action: function () {

                            }
                        },
                    }
                });

            });
            //Cancel
            $(document).on("click", ".CancelInit" + subTableName, function () {
                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var span = $(this).find(".label" + subTableName);
                    var select = $(this).find(".SelectLabel" + subTableName);
                    var input = $(this).find(".text" + subTableName);


                    if (column == 2) {
                        row.removeClass("CheckTableClass");
                    }
                    var UnknownCbox = $(this).find(".UnknownCbox" + subTableName);
                    var UnknownLabel = $(this).find(".UnknownLabel" + subTableName);
                    var SelectText = $(this).find(".SelectText" + subTableName);
                    if (SelectText.length > 0) {
                        var spanText = $(this).find("span:first").text();
                        for (var i = 0; i < SelectText[0].options.length; i++) {
                            if (SelectText[0].options[i].value == spanText) {
                                SelectText[0].options[i].selected = true;
                                break;
                            }
                        }
                    }
                    if (span.text() != "Unknown") {
                        input.removeAttr("disabled");
                        UnknownCbox.prop('checked', false);
                    } else {
                        input.attr("disabled", "disabled");
                        UnknownCbox.prop('checked', true);
                    }

                    input.val(span.html());
                    $(this).find(".errmessage").text("");
                    input.css("border", "");
                    SelectText.css("border", "");
                    span.show();
                    select.show();
                    UnknownCbox.hide();
                    UnknownLabel.hide();
                    input.hide();
                    $(this).find(".SelectText" + subTableName).hide();

                });
                row.find(".EditInit" + subTableName).show();
                row.find(".UpdateInit" + subTableName).hide();
                row.find(".DeleteInit" + subTableName).show();
                $(this).hide();
            });
        });

        rowData += '</tbody>';
        rowData +=
            '<tfoot>' +
            '<tr>';

        $.each(subTableValues, function (field) {
            rowData = rowData +
                CreateSubTableField(rowId, subTableValues[field]);
        });
        var jsonValue = JSON.stringify(subTableValues).toString().replaceAll('"', '¿');
        rowData = rowData + '<td>' +
            '<a value="save" href="javascript:;" onclick = "AddSubTableData(' + rowId + ',\'' + table + "SubTable" + rowId + '\',\'' + table + "SubTable" + rowId + 'Tbody\', \'' + jsonValue + '\', \'' + item.FieldName + '\');" > <i class="bi bi-plus-square px-2"></i></a > ' +
            '</td>' +
            '</tr></tfoot>';

        rowData = rowData +
            '</table>' +
            '</div>'
        '</td>';
        return rowData;
    }
}

function InsertSubTableRows(itemData, rowId, Value, rowName, subTableName, rowNum) {
    var division = InsertSubTableRowsDiv(itemData, itemData.FieldType, itemData.DropdownValues, rowId, Value, rowName, subTableName, rowNum);
    return division;
}

function InsertSubTableRowsDiv(item, fieldType, dropDownValues, rowId, Value, rowName, subTableName, rowNum) {
    fieldName = item.FieldName;
    var dataType = "";
    var controlType = "";
    var dBDataType = item.DBDataType;
    var data = Value;
    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Alph":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        default:
            dataType = "text";
            controlType = "input";
            break;
    }


    var fieldLength = "";
    if (item.DBDataType == "varchar" || item.DBDataType == "int") {
        fieldLength = item.FieldLength.trim();
    }

    if (fieldType == "Serial") {
        return '<td>' +
            '<span class="SubTableSerialId" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + rowId + '</span>' +
            '<input id="' + fieldName + 'Input' + rowName + '" value="' + rowId + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Code") {
        var options = "";

        var selectedValue = "";
        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + (Value == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
            if (Value == dropDownValues[value].DataVal) {
                selectedValue = dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal;
            }

        });

        return '<td>' +
            '<span style="display:none">' + Value + '</span>' +
            '<div class="SelectLabel' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + selectedValue + '</div>' +
            '<select style="display:none" id="' + fieldName + 'Input' + rowName + '" class="SelectText' + rowName + ' form-select input-field w-auto checkClass" >' +
            '<option></option>' +
            options +
            '</select>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Search") {
        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(Value);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (Value === null ? "" : Value);
        }

        return '<td>' +
            '<span class="" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>' +
            '<input id="' + fieldName + 'Input' + rowName + '" type="' + dataType + '" value="' + fieldData + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Alph" || fieldType == "Deci" || fieldType == "Date" || fieldType == "Time") {

        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(Value);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (Value === null ? "" : Value);
        }

        if (item.LabelSuffix == "Unknown") {

            if (Value == parseFloat(-1)) {
                fieldData = "Unknown";
            }
            else {
                fieldData = fieldData;
            }
        }
        if (fieldType == "Deci") {
            if (fieldData != "" && fieldData != "Unknown") {
                if (fieldData.toString().split(".").length == 1) {
                    fieldData = fieldData.toFixed("1");
                } else {
                    fieldData = fieldData;
                }
            }
        }

        var colData = "";
        colData = '<td>' +
            (item.LabelSuffix != null ? '<div class="input-group">' : '') +
            '<span class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + fieldData + '</span>' +
            '<input id="' + fieldName + 'Input' + rowName + '" name="' + fieldName + 'Input' + rowName + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + rowName + ' form-control checkClass input-field' +
            (dataType == "date" ? ' dateclass' : '') + '" type="' + (dataType == "date" ? 'text' : dataType) + '" value="' + fieldData + '" ' +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY " data-date-format="mm-dd-yyyy"' : '') + ' style="display:none"' +
            (fieldType == "Deci" ? (fieldData == "Unknown" ? 'disabled' : '') : '') +
            (dBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') +
            '/>' +
            (item.LabelSuffix != null ? ((item.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field UnknownCbox' + rowName + '" style="display:none" ' + (fieldData == "Unknown" ? 'checked' : "") + ' onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + 'Input' + subTableName + '\',\'' + rowNum + '\', this.value);" id="' + fieldName + "Input" + rowName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" style="display:none" class="form-label UnknownLabel' + rowName + '">Unknown</label>' : '') : "") +
            (item.LabelSuffix != null ? '</div>' : '');

        colData += '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';
        return colData;
    }
    else if (fieldType == "Radio" || fieldType == "Parent") {
        return "";
    }
    else if (fieldType == "Text") {
        var fieldData = "";
        fieldData = (viewModel[fieldName] === null ? "" : viewModel[fieldName]);

        return '<td>' +
            '<span class="label' + rowName + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + Value + '</span>' +
            '<textarea id="' + fieldName + 'Input' + rowName + '" class="text' + rowName + ' form-control input-field checkClass" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" type="' + dataType + '" value="' + Value + '" style="display:none">' +
            '' + Value + '' +
            '</textarea>' +
            '<span id="err' + fieldName + 'Input' + rowName + '" class="errmessage"></span>' +
            '</td>';

    }
}

async function AddSubTableData(rowId, subTableName, subTableBody, subTableData, fieldName) {
    var result = true;
    var jsonObject = JSON.parse((subTableData).replaceAll('¿', '"'));

    var blnErrText = true;
    var blnPass = true;

    $.each(jsonObject, function (field) {
        if (jsonObject[field].FieldType == "Search") {
            isSearch = true;
            return true;
        }
        var input = $("#" + jsonObject[field].FieldName + rowId);
        if (jsonObject[field].FieldLabel != "#" && typeof $("#" + jsonObject[field].FieldName + rowId)[0] != "undefined") {
            if (input.val().trim() != "") {
                blnPass = false;
            } else {
                blnPass &= true;
            }

            if (input.val() == "") {
                var errInput = $("#err" + jsonObject[field].FieldName + rowId);
                input.css("border", "");
                errInput.text("");
            }
        }

    });

    if (blnPass == false) {
        result &= await eval(ValidateSubTable(subTableName, rowId));

        if (result == true) {

            var rowData = '<tr class="CheckRow">';
            var tblDynamic = $("#" + subTableBody);
            var subTableRowId = 0;
            var lastRow = $("#" + subTableBody + " tr:last");
            var lastValue = lastRow.find(".SubTableSerialId").text();
            subTableRowId = (lastValue == '' ? 0 : parseInt(lastValue)) + 1;

            $.each(jsonObject, function (field) {
                var input = $("#" + jsonObject[field].FieldName + rowId);
                if (jsonObject[field].DisplayOnly == false) {
                    rowData = rowData + CreateDynamicSubTableRows(jsonObject, rowId, subTableRowId, field, subTableName);
                }

            });

            rowData = rowData + '<td>' +
                '<a class="Edit' + subTableName + subTableRowId + '" href="javascript:;"> <i class="bi bi-pencil-square px-3"></i></a>' +
                '<a class="Delete' + subTableName + subTableRowId + '" href="javascript:;"><i class="bi bi-trash px-3"></i></a>' +
                '<a href="javascript:;" class="Update' + subTableName + subTableRowId + '" style="display:none"><i class="bi bi-check2-square px-3"></i></a>' +
                '<a class="Cancel' + subTableName + subTableRowId + '" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill px-3"></i></a>' +
                '</td></tr>';

            // if (blnPass) {
            tblDynamic.append(rowData);
            $("#" + subTableName + " tr:eq(0)").css("color", "");
            $('.datepickerDynamic').datepicker({
                format: 'mm-dd-yyyy', //dd/mm/yyyy
                todayHighlight: true,
                //todayhighlight: 'TRUE', 
                autoclose: true,
                updateViewDate: true,
                container: 'body'

            });

            // }
            $.each(jsonObject, function (field) {
                var input = $("#" + jsonObject[field].FieldName + rowId);
                if (document.getElementById(jsonObject[field].FieldName + rowId) != null) {
                    if (document.getElementById(jsonObject[field].FieldName + rowId).hasAttribute("disabled") == true) {
                        input.removeAttr("disabled");
                        document.getElementById(jsonObject[field].FieldName + rowId + "Checkbox").checked = false;
                    }
                }
                input.val("");
                var errInput = $("#err" + jsonObject[field].FieldName + rowId);
                input.css("border", "");
                errInput.text("");
            });

            /*Edit*/
            $(".Edit" + subTableName + subTableRowId).on("click", function () {

                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var label = $(this).find(".label" + subTableName + subTableRowId);
                    var SelectLabel = $(this).find(".SelectLabel" + subTableName + subTableRowId);
                    var input = $(this).find(".text" + subTableName + subTableRowId);
                    var Select = $(this).find(".SelectText" + subTableName + subTableRowId);

                    if (column == 2) {
                        //inputClass.classList.add("tableClassOpen");
                        row.addClass("CheckTableClass");
                        //$("#tableClassName").val("table" + fieldName);
                        row.find(".Update" + subTableName + subTableRowId).css("color", "red");
                        row.find(".Cancel" + subTableName + subTableRowId).css("color", "red");
                        //selectClass.classList.add("tableClassOpen");
                    }

                    var UnknownCbox = $(this).find(".UnknownCbox" + subTableName + subTableRowId);
                    var UnknownLabel = $(this).find(".UnknownLabel" + subTableName + subTableRowId);

                    input.show();
                    Select.show();
                    UnknownCbox.show();
                    UnknownLabel.show();

                    label.hide();
                    SelectLabel.hide();

                });
                row.find(".Update" + subTableName + subTableRowId).show();
                row.find(".Cancel" + subTableName + subTableRowId).show();
                row.find(".Delete" + subTableName + subTableRowId).hide();
                $(this).hide();
            });
            /*Update*/
            $(".Update" + subTableName + subTableRowId).on("click", async function () {
                var blnEditPass = true;
                var UpdateResult = true;
                $.each(jsonObject, function (field) {

                    var errInput = $("#err" + jsonObject[field].FieldName + "Input" + subTableName + subTableRowId);
                    var editInput = $("#" + jsonObject[field].FieldName + "Input" + subTableName + subTableRowId);
                    if (jsonObject[field].FieldLabel != "#" && typeof $("#" + jsonObject[field].FieldName + "Input" + subTableName + subTableRowId)[0] != "undefined") {
                        if (editInput.val().trim() != "") {
                            blnEditPass = false;
                        } else {
                            blnEditPass &= true;
                        }

                        if (editInput.val() == "") {
                            editInput.css("border", "");
                            errInput.text("");
                        }
                    }
                });
                if (blnEditPass == false) {
                    UpdateResult &= await eval(ValidateRowEditSubTable(subTableName + subTableRowId, subTableName, rowId));

                    if (UpdateResult) {

                        var row = $(this).closest("tr");
                        //var row = $(this).closest("tr");
                        $("td", row).each(function (column) {
                            var Label = $(this).find(".label" + subTableName + subTableRowId);
                            var SelectLabel = $(this).find(".SelectLabel" + subTableName + subTableRowId);
                            var Text = $(this).find(".text" + subTableName + subTableRowId);
                            var Select = $(this).find(".SelectText" + subTableName + subTableRowId + " :selected");
                            var SelectText = $(this).find(".SelectText" + subTableName + subTableRowId);
                            var span = $(this).find('span:first');
                            span.text(Select.val());
                            Label.html(Text.val());
                            SelectLabel.html(Select.text());

                            if (column == 2) {
                                row.removeClass("CheckTableClass");
                            }
                            var UnknownCbox = $(this).find(".UnknownCbox" + subTableName + subTableRowId);
                            var UnknownLabel = $(this).find(".UnknownLabel" + subTableName + subTableRowId);

                            $(this).find(".errmessage").text("");
                            Text.css("border", "");
                            SelectText.css("border", "");

                            Label.show();
                            SelectLabel.show();
                            UnknownCbox.hide();
                            UnknownLabel.hide();
                            Text.hide();
                            $(this).find(".SelectText" + subTableName + subTableRowId).hide();
                        });
                        row.find(".Edit" + subTableName + subTableRowId).show();
                        row.find(".Cancel" + subTableName + subTableRowId).hide();
                        row.find(".Delete" + subTableName + subTableRowId).show();
                        row.find(".Update" + subTableName + subTableRowId).hide();
                    }
                }
                else {
                    $.alert({
                        title: 'Alert!',
                        content: 'Fields should not be empty!',
                        buttons: {
                            tryAgain: {
                                text: 'Ok',
                                btnClass: 'btn-blue',
                            }
                        }
                    });
                }
            });
            //Delete
            //$(document).on(".Delete" + subTableName + subTableRowId, function () {
            $(".Delete" + subTableName + subTableRowId).on("click", function () {

                var row = $(this).closest("tr");

                $.confirm({
                    title: 'Confirm!',
                    type: 'red',
                    content: "Are you sure to delete this row?",
                    buttons: {
                        Yes: {
                            text: 'Yes',
                            btnClass: 'btn-red',
                            action: function () {
                                row.remove();
                                for (var i = 0; i < tblDynamic[0].rows.length; i++) {
                                    $("#" + subTableName + " TBODY tr").find(".SubTableSerialId")[i].innerHTML = (i + 1);
                                }

                                //for (var i = 0; i < $("#" + subTableName /*+ " TBODY"*/)[0].rows.length; i++) {
                                //    $("#" + subTableName + " TBODY tr").find(".SubTableSerialId")[i].innerHTML = (i + 1);
                                //}
                            }
                        },
                        somethingElse: {
                            text: 'No',
                            btnClass: 'btn-blue',
                            action: function () {

                            }
                        },
                    }
                });

            });
            //Cancel
            $(".Cancel" + subTableName + subTableRowId).on("click", function () {
                var row = $(this).closest("tr");
                $("td", row).each(function (column) {
                    var span = $(this).find(".label" + subTableName + subTableRowId);
                    var select = $(this).find(".SelectLabel" + subTableName + subTableRowId);
                    var input = $(this).find(".text" + subTableName + subTableRowId);

                    if (column == 2) {
                        //inputClass.classList.add("tableClassOpen");
                        row.removeClass("CheckTableClass");
                        //$("#tableClassName").val("");
                        //selectClass.classList.add("tableClassOpen");
                    }

                    var SelectText = $(this).find(".SelectText" + subTableName + subTableRowId);
                    var UnknownCbox = $(this).find(".UnknownCbox" + subTableName + subTableRowId);
                    var UnknownLabel = $(this).find(".UnknownLabel" + subTableName + subTableRowId);
                    if (SelectText.length > 0) {
                        var spanText = $(this).find("span:first").text();
                        for (var i = 0; i < SelectText[0].options.length; i++) {
                            if (SelectText[0].options[i].value == spanText) {
                                SelectText[0].options[i].selected = true;
                                break;
                            }
                        }
                    }

                    if (span.text() != "Unknown") {
                        input.removeAttr("disabled");
                        UnknownCbox.prop('checked', false);
                    } else {
                        input.attr("disabled", "disabled");
                        UnknownCbox.prop('checked', true);
                    }

                    input.val(span.html());
                    //$(this).find(".SelectText" + subTableName + subTableRowId + " :selected").val(select.html());
                    $(this).find(".errmessage").text("");
                    input.css("border", "");
                    SelectText.css("border", "");
                    span.show();
                    select.show();
                    UnknownCbox.hide();
                    UnknownLabel.hide();
                    input.hide();
                    $(this).find(".SelectText" + subTableName + subTableRowId).hide();

                });
                row.find(".Edit" + subTableName + subTableRowId).show();
                row.find(".Update" + subTableName + subTableRowId).hide();
                row.find(".Delete" + subTableName + subTableRowId).show();
                //row.find(".errmessage").hide();
                $(this).hide();
            });
        }
    }
    else {
        $.alert({
            title: 'Alert!',
            content: 'Fields should not be empty!',
            buttons: {
                tryAgain: {
                    text: 'Ok',
                    btnClass: 'btn-blue',
                }
            }
        });
        //saveButton.removeAttr("disabled");
    }

    //subTableDynamic = $("#" + subTableName);
    //var receiveCount = 0;

    ////var count = 0;
    //var lastRow = $("#" + subTableName + " tbody tr:last");
    //var lastValue = lastRow.find("td:eq(0)").text();

    //receiveCount = (lastValue == '' ? 0 : parseInt(lastValue)) + 1;

    //var subRowData = '<tbody><tr><td>' +
    //    '<span class="label" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + receiveCount + '</span>' +
    //    '</td>';


    //$.each(subTableData, function (field) {
    //    receiveInput = subTableData[field].FieldName;

    //    subRowData = subRowData +
    //        CreateDynamicSubTableRows(rowId, subTableData[field]);

    //    $("#" + subTableData[field].FieldName + rowId).val("");

    //});

    //subRowData = subRowData + '<td>' +
    //    '<a class="EditReceive" href="javascript:;"> <i class="bi bi-pencil-square"></i></a>' +
    //    '<a class="DeleteReceive" href="javascript:;"><i class="bi bi-trash"></i></a>' +
    //    '<a href="javascript:;" class="UpdateReceive" style="display:none"><i class="bi bi-check2-square"></i></a>' +
    //    '<a class="CancelReceive" href="javascript:;" style="display:none"><i class="bi bi-x-circle-fill"></i></a>' +
    //    '</td>';

    //subRowData = subRowData + '</tr></tbody>';
    //subTableDynamic.append(subRowData);

    ////edit
    //$("body").on("click", "#" + subTableName + " TBODY .EditReceive", function () {
    //    var row = $(this).closest("tr");
    //    $("td", row).each(function () {

    //        var select = $(this).find("select");
    //        var input = $(this).find("input");

    //        select.show();
    //        input.show();

    //        $(this).find(".subLabel").hide();
    //        $(this).find(".subSelectLabel").hide();

    //    });
    //    row.find(".UpdateReceive").show();
    //    row.find(".CancelReceive").show();
    //    row.find(".DeleteReceive").hide();
    //    $(this).hide();
    //});

    ///*Update*/
    //$("body").on("click", "#" + subTableName + " TBODY .UpdateReceive", function () {

    //    var row = $(this).closest("tr");

    //    $("td", row).each(function () {

    //        var subLabel = $(this).find(".subLabel");
    //        var subSelectLabel = $(this).find(".subSelectLabel");
    //        var subText = $(this).find(".subText");
    //        var subSelect = $(this).find(".subSelect :selected");

    //        subLabel.html(subText.val());
    //        subSelectLabel.html(subSelect.text());

    //        subLabel.show();
    //        subSelectLabel.show();
    //        subText.hide();
    //        $(this).find(".subSelect").hide();

    //    });
    //    row.find(".EditReceive").show();
    //    row.find(".CancelReceive").hide();
    //    row.find(".DeleteReceive").show();
    //    $(this).hide();


    //});
    ////Delete
    //$("body").on("click", "#" + subTableName + " TBODY .DeleteReceive", function () {

    //    var row = $(this).closest("tr");
    //    row.remove();

    //});

    ////Cancel
    //$("body").on("click", "#" + subTableName + " TBODY .CancelReceive", function () {
    //    var row = $(this).closest("tr");
    //    $("td", row).each(function () {
    //        var span = $(this).find(".subLabel");
    //        var select = $(this).find(".subSelectLabel");
    //        var input = $(this).find(".subText");

    //        input.val(span.html());
    //        $(this).find(".subSelect :selected").val(select.html());
    //        span.show();
    //        select.show();
    //        input.hide();
    //        $(this).find(".subSelect").hide();

    //    });
    //    row.find(".EditReceive").show();
    //    row.find(".UpdateReceive").hide();
    //    row.find(".DeleteReceive").show();
    //    $(this).hide();
    //});

}
//sub-table inputs
function CreateSubTableField(rowId, subTableItem) {
    var division = DynamicSubTableTextBox(rowId, subTableItem.FieldLabel, subTableItem.FieldName, subTableItem.FieldType, subTableItem.DropdownValues, subTableItem.DBDataType, subTableItem);
    return division;
}

function DynamicSubTableTextBox(rowId, caption, fieldName, fieldType, dropDownValues, dBDataType, subTableItem) {
    var dataType = "";
    var controlType = "";

    switch (fieldType) {

        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Time":
            dataType = "time";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Alph":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        case "Radio":
            dataType = "radio";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
            break;
    }
    if (fieldType == "Serial") {
        return '<td>' +
            '</td>';
    }
    if (dataType == "dropdown") {
        var options = "";

        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + ($("#" + fieldName).val() == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';
        });
        return '<td>' +

            '<select id="' + fieldName + rowId + '" class="SelectText ' + rowId + ' form-select input-field" >' +
            '<option></option>' +

            options +
            '</select>' +
            (subTableItem.LabelSuffix != null ? (subTableItem.LabelSuffix.length > 0 ? ((subTableItem.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field" onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + '\', this.value);" id="' + fieldName + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" class="form-label">' + subTableItem.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + subTableItem.LabelSuffix + '</label>') : "") : "") +
            '<span id="err' + fieldName + rowId + '" ></span>' +
            '</td>';

    }
    else if (fieldType == "Parent") {
        return "";
    }
    else {
        var errFieldName = "err" + fieldName;
        var fieldData = "";
        if (fieldType == "Date") {
            fieldData = parseJsonDateString(viewModel[fieldName]);
        } else if (fieldType == "Time") {
            fieldData = parseJsonTimeString(viewModel[fieldName]);
        } else {
            fieldData = (viewModel[fieldName] === null || typeof viewModel[fieldName] == "undefined" ? "" : viewModel[fieldName]);
        }

        var fieldLength = "";

        if (subTableItem.DBDataType == "varchar" || subTableItem.DBDataType == "int") {
            fieldLength = subTableItem.FieldLength.trim();
        }

        var htmlCode = '<td>' +
            (fieldType == "Search" || subTableItem.LabelSuffix != null ? '<div class="input-group">' : '') +
            '<' + controlType + ' autocomplete="off" type="' + (dataType == "date" ? 'text' : dataType) + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"')  + '" class="form-control input-field' +
            (dataType == "date" ? ' dateclass datepickerDynamic' : '') + '" name="' + fieldName + rowId + '" id="' + fieldName + rowId + '"' +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY" data-date-format="mm-dd-yyyy"' : '') + /*(fieldType == "Deci" ? 'onchange="return isNumber(event);" min="0"' : '') +*/
            (dBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress = "return event.charCode >= 48 && event.charCode <= 57"' : '') + ' /> ' +
            (controlType == "textarea" ? fieldData + '</textarea>' : '') +
            (subTableItem.LabelSuffix != null ? (subTableItem.LabelSuffix.length > 0 ? ((subTableItem.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field" onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + '\',\'' + rowId + '\', this.value);" id="' + fieldName + rowId + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" class="form-label">' + subTableItem.LabelSuffix + '</label>' : '<label for=suf"' + fieldName + '" class="form-label"> &nbsp;' + subTableItem.LabelSuffix + '</label>') : "") : "") +
            (fieldType == "Search" ? '<button class="btn btn-outline-secondary input-field pt-1" type="button" id="search' + fieldName +
                '" onclick="Search' + fieldName + '()"><i class="bi bi-arrow-repeat"></i></button>' : '') +
            (fieldType == "Search" || subTableItem.LabelSuffix != null ? '</div>' : '') +
            '<span id="err' + fieldName + rowId + '" ></span>' +
            '</td>';
        if (fieldType == "Date") {
            //$(".datepickerDynamic").on("focus", function () {
            //    $(document).on("click", ".datepickerDynamic", function () {
            //        $(this).datepicker();
            //    });​
        }

        return htmlCode;
    }
}
//sub-table rows
function CreateDynamicSubTableRows(rowData, rowId, subTableRowId, fieldId, table) {
    var itemData = rowData[fieldId];
    var division = DynamicSubTableRows(itemData.FieldName, itemData.FieldType, itemData.DropdownValues, rowId, rowData, fieldId, itemData.DBDataType, table, itemData.TableValues, subTableRowId, itemData);
    return division;
}

function DynamicSubTableRows(fieldName, fieldType, dropDownValues, rowId, rowdata, fieldId, dBDataType, table, subTableValues, subTableRowId, itemData) {
    var dataType = "";
    var controlType = "";

    switch (fieldType) {
        case "Date":
            dataType = "date";
            controlType = "input";
            break;
        case "Search":
            dataType = "text";
            controlType = "input";
            break;
        case "Alph":
            dataType = "text";
            controlType = "input";
            break;
        case "Text":
            dataType = "textarea";
            controlType = "textarea";
            break;
        case "Code":
            dataType = "dropdown";
            controlType = "select";
            break;
        case "Cbox":
            dataType = "checkbox";
            controlType = "input";
            break;
        case "Table":
            dataType = "Table";
            controlType = "Table";
            break;
        case "Radio":
            dataType = "radio";
            controlType = "input";
            break;
        default:
            dataType = "text";
            controlType = "input";
            break;
    }

    // '<tr>'
    //var rowData = '<tr>';

    if (fieldType == "Serial") {
        return '<td>' +
            '<label class="SubTableSerialId" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + subTableRowId + '</label>' +
            '<input id="' + fieldName + 'Input' + table + subTableRowId + '" value="' + subTableRowId + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + table + subTableRowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Parent") {
        return "";
    }
    else if (fieldType == "Radio") {
        return '<td class="text-center">' +

            '<br>' +
            '<br>' +
            'Select default'
        '<input class="form-check-input" type="' + dataType + '" name="flexRadioDefault" id="Default' + rowId + '" checked="">' +
            '</td>';
    }
    else if (fieldType == "Code") {
        var options = "";

        //$.each(dropDownValues, function (values) {
        //    options = options + '<option value="' + dropDownValues[values].Value + '"' + ($("#" + fieldName).val() == dropDownValues[values].Value ? "selected" : "") + '>' + dropDownValues[values].Text + '</option>';
        //});
        $.each(dropDownValues, function (value) {
            options = options + '<option value="' + dropDownValues[value].DataVal + '" ' + ($("#" + fieldName + rowId).val() == dropDownValues[value].DataVal ? 'selected' : '') + '>' + dropDownValues[value].DispCode + ": " + dropDownValues[value].DispVal + '</option>';

            //if (dropDownValues[value].DispCode.trim() == dropDownValues[value].DispVal.trim()) {
            //    options = dropDownValues[value].DispVal.trim();
            //}
        });

        return '<td>' +
            '<span style="display:none">' + $("#" + fieldName + rowId).val() + '</span>' +
            '<div class="SelectLabel' + table + subTableRowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName + rowId + " :selected").text() + '</div>' +
            '<select style="display:none" id="' + fieldName + 'Input' + table + subTableRowId + '" class="SelectText' + table + subTableRowId + ' form-select input-field w-auto checkClass" >' +
            '<option></option>' +

            options +
            '</select>' +
            '<span id="err' + fieldName + 'Input' + table + subTableRowId + '" ></span>' +
            '</td>';
    }
    else if (fieldType == "Search") {
        return '<td>' +
            '<span class="" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName + rowId).val() + '</span>' +
            '<input id="' + fieldName + 'Input' + table + subTableRowId + '" type="' + dataType + '" value="' + $("#" + fieldName + rowId).val() + '" style="display:none"/>' +
            '<span id="err' + fieldName + 'Input' + table + subTableRowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Alph" || fieldType == "Date" || fieldType == "Time" || fieldType == "Deci") {

        var fieldLength = "";
        if (fieldName.indexOf("Cusip") > -1 || fieldName.indexOf("Description") > -1) {
            if (itemData.FieldLength.trim() == 9 || itemData.FieldLength.trim() == 75) {
                fieldLength = itemData.FieldLength.trim();
            }
        }

        if (fieldType == "Deci") {
            if ($("#" + fieldName + rowId).val() != "" && $("#" + fieldName + rowId).val() != "Unknown") {
                if ($("#" + fieldName + rowId).val().toString().split(".").length == 1) {
                    $("#" + fieldName + rowId).value = parseFloat($("#" + fieldName + rowId).val()).toFixed(1);
                } else {
                    $("#" + fieldName + rowId).value = $("#" + fieldName + rowId).val();
                }
            }
        }

        return '<td>' +
            (itemData.LabelSuffix != null ? '<div class="input-group">' : '') +
            '<span class="label' + table + subTableRowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + $("#" + fieldName + rowId).val() + '</span>' +
            '<input id="' + fieldName + 'Input' + table + subTableRowId + '" name="' + fieldName + 'Input' + table + subTableRowId + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"') + '" class="text' + table + subTableRowId + ' form-control checkClass input-field' +
            (dataType == "date" ? ' dateclass datepickerDynamic' : '') + '" type="' + (dataType == "date" ? 'text' : dataType) + '" value="' + $("#" + fieldName + rowId).val() + '" ' +
            (dataType == "date" ? ' data-provide="datepicker" placeholder="MM-DD-YYYY " data-date-format="mm-dd-yyyy"' : '') + ' style="display:none"' +
            (fieldType == "Deci" ? ($("#" + fieldName + rowId).val() == "Unknown" ? 'disabled' : '') : '') +
            (dBDataType == "int" ? ' onpaste="handlePaste(event,' + fieldLength + ')" onkeypress="return event.charCode >= 48 && event.charCode <= 57"' : '') + '/>' +
            (itemData.LabelSuffix != null ? ((itemData.LabelSuffix == "Unknown") ? '&nbsp;<' + controlType + ' type="checkbox" class="form-check-control input-field UnknownCbox' + table + subTableRowId + '" style="display:none" ' + ($("#" + fieldName + rowId).val() == "Unknown" ? 'checked' : "") + ' onchange="UnknownSubTableCheckboxClicked(\'' + fieldName + 'Input' + table + '\',\'' + subTableRowId + '\', this.value);" id="' + fieldName + "Input" + table + subTableRowId + 'Checkbox"/>&nbsp;' +
                '<label for=suf"' + fieldName + '" style="display:none" class="form-label UnknownLabel' + table + subTableRowId + '">Unknown</label>' : '') : "") + (itemData.LabelSuffix != null ? '</div>' : '') +

            '<span id="err' + fieldName + 'Input' + table + subTableRowId + '" class="errmessage"></span>' +

            '</td>';
    }
    else if (fieldType == "Text") {
        var addedValue = $("#" + fieldName + rowId).val();
        $.each(rowdata, function (field) {
            if (field > fieldId) {
                if (rowdata[field].DisplayOnly == true) {
                    addedValue += (addedValue != "" ? ", " : "") + rowdata[field].FieldLabel;
                    if (rowdata[field].FieldType != "Label") {
                        addedValue += " " + $("#" + rowdata[field].FieldName + rowId).val() + " ";
                    }
                    addedValue += (rowdata[field].LabelSuffix != null ? rowdata[field].LabelSuffix : "");
                } else {
                    return false;
                }
            }
        });

        var fieldLength = "";
        if (fieldName.indexOf("Cusip") > -1 || fieldName.indexOf("Description") > -1) {
            if (itemData.FieldLength.trim() == 9 || itemData.FieldLength.trim() == 75) {
                fieldLength = itemData.FieldLength.trim();
            }
        }

        addedValue = addedValue.trim();

        return '<td>' +
            '<span class="label' + table + subTableRowId + '" style="color: black; font-family: Arial; font-size: 10pt; font-weight: normal">' + addedValue + '</span>' +
            '<textarea id="' + fieldName + 'Input' + table + subTableRowId + '" ' + (fieldLength == 0 ? '' : ' maxlength = "' + fieldLength + '"')  + '" class="text' + table + subTableRowId + ' form-control input-field checkClass" type="' + dataType + '" value="' + addedValue + '" style="display:none">' +
            '' + addedValue + '' +
            '</textarea>' +
            '<span id="err' + fieldName + 'Input' + table + subTableRowId + '" class="errmessage"></span>' +
            '</td>';
    }
    else if (fieldType == "Table") {
        var rowData = "";
        //rowData = '<td>' +
        //    '<div class="table-responsive" > ' +
        //    '<table id="' + table + "SubTable" + rowId + '" class="table mb-0 subtable align-middle table-bordered">' +
        //    '<thead>' +
        //    '<tr>';
        ////'<th colspan="1" rowspan="2">#</th>';
        //$.each(subTableValues, function (field) {
        //    if (subTableValues[field].TableCols == true) {
        //        rowData = rowData + '<th>' + subTableValues[field].FieldLabel.replaceAll("Select ", "") + '</th>';
        //    }

        //});

        //rowData = rowData +
        //    '<th> Actions</th ></tr></thead>';

        ////Sub-table footer
        //rowData = rowData +
        //    '<tfoot>' +
        //    '<tr>';

        //$.each(subTableValues, function (field) {
        //    rowData = rowData +
        //        CreateSubTableField(rowId, subTableValues[field]);
        //});
        //var jsonValue = JSON.stringify(subTableValues).toString().replaceAll('"', '¿');
        //rowData = rowData + '<td>' +
        //    '<a value="save" href="javascript:;" onclick = "AddSubTableData(' + rowId + ',\'' + table + "SubTable" + rowId + '\', \'' + jsonValue + '\');" > <i class="bi bi-plus-square px-2"></i></a > ' +
        //    '</td>' +
        //    '</tr></tfoot>';

        //rowData = rowData +
        //    //'</tr></tfoot>' +
        //    '</table>' +
        //    '</div>'
        //'</td>';
        return rowData;
    }
}

function isValidDate(value) {
    var input = parseJsonDateString(value);

    var mydate = new Date(parseJsonDateString(value))
    //return mydate.isValid();
    if (Object.prototype.toString.call(mydate) === "[object Date]") {
        // it is a date
        if (isNaN(mydate)) { // d.getTime() or d.valueOf() will also work
            return false; // date object is not valid
        } else {
            return true;// date object is valid
        }
    } else {
        return false; // not a date object
    }
}

Date.prototype.isValid = function () {

    // If the date object is invalid it
    // will return 'NaN' on getTime()
    // and NaN is never equal to itself.
    return this.getTime() === this.getTime();
};

//Check is Numeric
function isNumeric(e) {
    var deciVal = e.target.value;
    var regex = /^\d{0,13}(\.\d{1,4}0*)?$/;
    if (deciVal.match(regex)) {
        return true;
    }
    else {
        if (isNaN(deciVal.split(".")[0]) == true && isNaN(deciVal.split(".")[1]) == true ||
            isNaN(deciVal.split(".")[0]) == false && isNaN(deciVal.split(".")[1]) == true ||
            isNaN(deciVal.split(".")[0]) == true && isNaN(deciVal.split(".")[1]) == false) {
            $.alert({
                title: 'Alert!',
                content: 'Please, check the decimal value!',
                buttons: {
                    tryAgain: {
                        text: 'OK',
                        btnClass: 'btn-blue',
                        action: function () {
                            e.target.value = "";
                        }
                    }
                }
            });
        }
        else {
            $.alert({
                title: 'Alert!',
                content: 'Please, check the decimal value!',
                buttons: {
                    tryAgain: {
                        text: 'OK',
                        btnClass: 'btn-blue',
                        action: function () {
                            var value = deciVal.indexOf(".");
                            var deci = deciVal.substring(value + 1);
                            var lessDigit = deci.length - 4;

                            e.target.value = deciVal.substring(0, deciVal.length - lessDigit);
                        }
                    }
                }
            });
        }
        return false;
    }
}

//isInteger function // 
function isInteger(e) {
    var keyCode = (e.which) ? e.which : e.keyCode;
    if (keyCode > 31 && (keyCode < 48 || keyCode > 57)) {
        // && keyCode != 46
        $.alert({
            title: 'Alert!',
            content: 'Please, Enter numeric values here'
        });
        e.keyCode = 0;
        return false;
    }
    return true;
}
//function SearchCusipNumber() {
//    var mCUSIPNumber = $("#CusipNumber").val();
//    $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
//        if (mCUSIPNumber == null || mCUSIPNumber == "") {
//            $.alert({
//                title: 'Alert!',
//                content: 'CUSIP not found!',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue'
//                    }
//                }
//            });
//        }
//        else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
//            $.alert({
//                title: 'Alert!',
//                content: 'CUSIP should have 6 or 9 characters',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue',
//                        action: function () {
//                        }
//                    }
//                }
//            });
//            return false;
//        }
//        else {
//            if (data.IssuerDescription != null) {

//                if ($("#IssuerDescription").val() != "" || $("#IssueDescription").val() != "") {

//                    $.confirm({
//                        title: 'Confirm!',
//                        type: 'blue',
//                        content: "Do you wish to overwrite the existing Cusip information?",
//                        buttons: {
//                            Yes: {
//                                text: 'Yes',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#IssuerDescription").val(data.IssuerDescription);
//                                    $("#IssueDescription").val(data.IssueDescription);
//                                    $("#InterestRate").val(data.InterestRate);
//                                    $("#InterestRate").removeAttr("disabled");
//                                    $("#InterestRateCode").val("");
//                                    $("#InterestRateCodeDescription").val("");

//                                    $("#MaturityDate").val(parseJsonDateString(data.MaturityDate));
//                                    $("#DatedDate").val(parseJsonDateString(data.DatedDate));
//                                    $("#MaturityDate").datepicker("setDate", parseJsonDateString(data.MaturityDate));
//                                    $("#DatedDate").datepicker("setDate", parseJsonDateString(data.DatedDate));

//                                    $("#IssuerDescription").css("border", "");
//                                    $("#IssueDescription").css("border", "");
//                                    $("#errIssuerDescription").text("");
//                                    $("#errIssueDescription").text("");
//                                }
//                            },
//                            somethingElse: {
//                                text: 'No',
//                                btnClass: 'btn-blue',
//                                action: function () {

//                                }
//                            },
//                        }
//                    });

//                } else {
//                    $("#IssuerDescription").val(data.IssuerDescription);
//                    $("#IssueDescription").val(data.IssueDescription);
//                    $("#InterestRate").val(data.InterestRate);
//                    $("#InterestRate").removeAttr("disabled");
//                    $("#InterestRateCode").val("");
//                    $("#InterestRateCodeDescription").val("");

//                    $("#MaturityDate").val(parseJsonDateString(data.MaturityDate));
//                    $("#DatedDate").val(parseJsonDateString(data.DatedDate));
//                    $("#MaturityDate").datepicker("setDate", parseJsonDateString(data.MaturityDate));
//                    $("#DatedDate").datepicker("setDate", parseJsonDateString(data.DatedDate));

//                    $("#IssuerDescription").css("border", "");
//                    $("#IssueDescription").css("border", "");
//                    $("#errIssuerDescription").text("");
//                    $("#errIssueDescription").text("");
//                }

//            }
//            else {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'CUSIP not found!',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                            action: function () {
//                                $("#IssuerDescription").val("");
//                                $("#IssueDescription").val("");
//                                $("#InterestRate").val("");
//                                $("#InterestRateCode").val("");
//                                $("#InterestRateCodeDescription").val("");
//                                $("#MaturityDate").val("");
//                                $("#DatedDate").val("");
//                            }
//                        }
//                    }
//                });
//            }
//        }
//    });
//}
////function SearchCusipNumberOnChange() {
////    var mCUSIPNumber = $("#CusipNumber").val();

////    $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
////        if (mCUSIPNumber == null || mCUSIPNumber == "") {
////            $.alert({
////                title: 'Alert!',
////                content: 'CUSIP Number can not be empty',
////                buttons: {
////                    tryAgain: {
////                        text: 'OK',
////                        btnClass: 'btn-blue'
////                    }
////                }
////            });
////            //return false;
////        }
////        else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
////            //$.alert({
////            //    title: 'Alert!',
////            //    content: 'CUSIP Number should have 6 or 9 characters',
////            //    buttons: {
////            //        tryAgain: {
////            //            text: 'OK',
////            //            btnClass: 'btn-blue',
////            //            action: function () {
////            //                //$("#CusipNumber").val("");
////            //                $("#IssuerDescription").val("");
////            //                $("#IssueDescription").val("");
////            //                $("#InterestRate").val("");

////            //                $("#MaturityDate").val("");
////            //                $("#DatedDate").val("");
////            //            }
////            //        }
////            //    }
////            //});
////            return false;
////        }
////        else {
////            if (data.IssuerDescription != null) {
////                $("#IssuerDescription").val(data.IssuerDescription);
////                $("#IssueDescription").val(data.IssueDescription);
////                $("#InterestRate").val(data.InterestRate);

////                $("#MaturityDate").val(parseJsonDateString(data.MaturityDate));
////                $("#DatedDate").val(parseJsonDateString(data.DatedDate));

////                $("#IssuerDescription").css("border", "");
////                $("#IssueDescription").css("border", "");
////                $("#errIssuerDescription").text("");
////                $("#errIssueDescription").text("");
////                $("#CusipNumber").css("border", "");
////                $("#errCusipNumber").text("");
////            }
////            else {

////                $("#errCusipNumber").addClass("badge bg-danger text-wrap");
////                $("#errCusipNumber").css("width", "14rem");
////                $("#errCusipNumber").text("Cusip " + mCUSIPNumber + " Not Found");
////                $("#CusipNumber").css("border", "2px solid red");

////                var delayInMilliseconds = 2000; //1 second

////                setTimeout(function () {
////                    $("#CusipNumber").val("");
////                    $("#CusipNumber").css("border", "");
////                    $("#errCusipNumber").text("");
////                }, delayInMilliseconds);


////                $("#IssuerDescription").val("");
////                $("#IssueDescription").val("");
////                $("#InterestRate").val("");

////                $("#MaturityDate").val("");
////                $("#DatedDate").val("");
////            }
////        }
////        /* }*/
////    });
////}
//function SearchNewIssueCusip() {
//    var mCUSIPNumber = $("#NewIssueCusip").val();
//    var dataValue = "";

//    return new Promise(resolve => {
//        $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
//            dataValue = data;
//            if (mCUSIPNumber == null || mCUSIPNumber == "") {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP not found',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//            else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP should have 6 or 9 characters',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//            else if (data.IssuerDescription != null) {
//                resolve(true);
//                if ($("#NewIssuerDescription").val() != "" || $("#NewIssueDescription").val() != "") {
//                    $.confirm({
//                        title: 'Confirm!',
//                        type: 'blue',
//                        content: "Do you wish to overwrite the existing Cusip information?",
//                        buttons: {
//                            Yes: {
//                                text: 'Yes',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#NewIssuerDescription").val(data.IssuerDescription);
//                                    $("#NewIssueDescription").val(data.IssueDescription);
//                                }
//                            },
//                            somethingElse: {
//                                text: 'No',
//                                btnClass: 'btn-blue',
//                                action: function () {

//                                }
//                            },
//                        }
//                    });

//                } else {
//                    $("#NewIssuerDescription").val(data.IssuerDescription);
//                    $("#NewIssueDescription").val(data.IssueDescription);
//                }

//            } else {
//                resolve(false);
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP not found!',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                            action: function () {
//                                $("#NewIssueCusip").val("");
//                                $("#NewIssuerDescription").val("");
//                                $("#NewIssueDescription").val("");
//                            }
//                        }
//                    }
//                });
//            }
//        });
//    });
//}

//function SearchWTermsCusip() {
//    var mCUSIPNumber = $("#WTermsCusip").val();
//    var dataValue = "";

//    return new Promise(resolve => {
//        $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
//            dataValue = data;
//            if (mCUSIPNumber == null || mCUSIPNumber == "") {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP not found',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            } else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP should have 6 or 9 characters',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//            else if (data.IssuerDescription != null) {
//                resolve(true);
//                if ($("#WTermsIssuerDescription").val() != "" || $("#WTermsIssueDescription").val() != "") {
//                    $.confirm({
//                        title: 'Confirm!',
//                        type: 'blue',
//                        content: "Do you wish to overwrite the existing Cusip information?",
//                        buttons: {
//                            Yes: {
//                                text: 'Yes',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#WTermsIssuerDescription").val(data.IssuerDescription);
//                                    $("#WTermsIssueDescription").val(data.IssueDescription);
//                                }
//                            },
//                            somethingElse: {
//                                text: 'No',
//                                btnClass: 'btn-blue',
//                                action: function () {

//                                }
//                            },
//                        }
//                    });

//                } else {
//                    $("#WTermsIssuerDescription").val(data.IssuerDescription);
//                    $("#WTermsIssueDescription").val(data.IssueDescription);
//                }
//                //$("#WTermsIssuerDescription").val(data.IssuerDescription);
//                //$("#WTermsIssueDescription").val(data.IssueDescription);
//            } else {

//                resolve(false);
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP Not Found!',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                            action: function () {
//                                $("#WTermsCusip").val("");
//                                $("#WTermsIssuerDescription").val("");
//                                $("#WTermsIssueDescription").val("");
//                            }
//                        }
//                    }
//                });
//            }
//        });
//    });
//}

//function SearchFiduciaryNotice() {
//    if ($("#SourceName").val() != '') {

//        if ($("#SourceName :selected").text().split(":")[1].trim() == "Fiduciary Communications") {
//            var mFiduciaryNumber = $("#FiduciaryNotice").val();
//            if (mFiduciaryNumber == null || mFiduciaryNumber == "") {
//                var lblFiduciary = document.getElementById('lblFiduciaryNoticeDate');
//                lblFiduciary.innerHTML = "";
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Fiduciary Notice Not Found',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            } else {
//                var lblFiduciary = document.getElementById('lblFiduciaryNoticeDate');

//                $.get(baseURL + "FASEntry/GetFiduciaryDate", { searchNumber: $("#FiduciaryNotice").val() }, function (data) {

//                    if (data != "" && mFiduciaryNumber.length == 6) {
//                        if (lblFiduciary.innerHTML != "") {
//                            $.confirm({
//                                title: 'Confirm!',
//                                type: 'blue',
//                                content: "Do you wish to overwrite the existing Fiduciary Notice information?",
//                                buttons: {
//                                    Yes: {
//                                        text: 'Yes',
//                                        btnClass: 'btn-blue',
//                                        action: function () {
//                                            lblFiduciary.innerHTML = "";
//                                            lblFiduciary.innerHTML = parseJsonDateString(data);
//                                        }
//                                    },
//                                    somethingElse: {
//                                        text: 'No',
//                                        btnClass: 'btn-blue',
//                                        action: function () {

//                                        }
//                                    },
//                                }
//                            });

//                        } else {
//                            lblFiduciary.innerHTML = "";
//                            lblFiduciary.innerHTML = parseJsonDateString(data);
//                        }
//                        //lblFiduciary.innerHTML = parseJsonDateString(data);
//                    } else {
//                        lblFiduciary.innerHTML = "";
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Fiduciary Notice Not Found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    action: function () {
//                                        //$("#FiduciaryNotice").val("");
//                                    }
//                                }
//                            }
//                        });
//                    }
//                });
//            }
//        }

//    }
//}

//function SearchRedemAgentNum() {
//    var redemptionNumber = $("#RedemAgentNum").val();
//    var validRedemption = false;

//    var dataValue = "";

//    return new Promise(resolve => {
//        if (redemptionNumber == null || redemptionNumber == "") {
//            $.alert({
//                title: 'Alert!',
//                content: 'Redemption Number not found',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue',
//                    }
//                }
//            });
//        }
//        else {

//            $.ajax({
//                type: "GET",
//                url: baseURL + "FASEntry/GetAgentInfo",
//                data: { "agentNumber": redemptionNumber, "agentType": 1 },
//                contentType: "application/json; charset=utf-8",
//                dataType: "json",
//                success: function (data) {
//                    dataValue = data;
//                    if (data.Agent_Name != null && data.Agent_Name != '') {

//                        $("#RedemAgentPhone").val(data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4));
//                        $("#RedemAgentDescription").val((data.Mail_Code_Description != null ? data.Mail_Code_Description + ' - ' : '') +
//                            data.Agent_Name + ', ' + (data.Attention !== null ? "Attn: " + data.Attention + ', ' : "") + (data.Address_1 !== null ? data.Address_1 + ', ' : "") +
//                            (data.Address_2 !== null ? data.Address_2 + ', ' : "") + (data.Address_3 !== null ? data.Address_3 + ', ' : "") +
//                            (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                            (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));

//                        $("#RedemAgentPhone").css("border", "");
//                        $("#errRedemAgentPhone").text("");
//                        resolve(true);
//                        validRedemption = true;

//                    } else {

//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Redemption data not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    action: function () {
//                                        $("#RedemAgentNum").val("");
//                                        $("#RedemAgentPhone").val("");
//                                        $("#RedemAgentDescription").val("");
//                                    }
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }

//                },
//                error: function () {
//                    resolve(false);
//                    $.alert({
//                        title: 'Alert!',
//                        content: 'Redemption data not found!',
//                        buttons: {
//                            tryAgain: {
//                                text: 'OK',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#RedemAgentNum").val("");
//                                }
//                            }
//                        }
//                    });
//                }

//            });
//        }
//    });
//    return validRedemption;

//}

//async function SearchTrustAgentNum() {

//    var trusteeNumber = $("#TrustAgentNum").val();
//    var validTrustee = false;

//    var dataValue = "";

//    return new Promise(resolve => {
//        $.ajax({
//            type: "GET",
//            url: baseURL + "FASEntry/GetAgentInfo",
//            data: { "agentNumber": trusteeNumber, "agentType": 2 },
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            success: function (data) {
//                dataValue = data;
//                if (data != null) {
//                    if (trusteeNumber == null || trusteeNumber == "") {
//                        validTrustee &= true;
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Trustee Number not found',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                    }
//                    else if (data.Agent_Name != null && data.Agent_Name != '') {

//                        $("#TrustAgentPhone").val(data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4));
//                        $("#TrustAgentDescription").val(data.Agent_Name + ', ' + (data.Address_1 !== null ? data.Address_1 + ', ' : "") + (data.Address_2 !== null ? data.Address_2 + ', ' : "") +
//                            (data.Address_3 !== null ? data.Address_3 + ', ' : "") + (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                            (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));

//                        $("#TrustAgentPhone").css("border", "");
//                        $("#errTrustAgentPhone").text("");

//                        validTrustee = true;
//                        resolve(true);
//                    }
//                    else {

//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Trustee data not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    action: function () {
//                                        $("#TrustAgentNum").val("");
//                                        $("#TrustAgentPhone").val("");
//                                        $("#TrustAgentDescription").val("");

//                                    }
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }
//                }
//            },
//            error: function () {
//                resolve(false);
//            }

//        });

//    });
//    return validTrustee;
//}
////SearchAgentNum
//function SearchAgentNum(fieldsList) {

//    var tableParams = fieldsList.split("|");
//    var fields = tableParams[0].split(",");

//    var agentNumber = $("#" + fields[0]).val();
//    var validAgent = false;
//    var dataValue = "";
//    var agentCaption = tableParams[1].split(",");
//    var alertLabel = "";
//    alertLabel = agentCaption[0].replaceAll("Select", "");
//    return new Promise(resolve => {
//        if (agentNumber == null || agentNumber == "") {
//            $.alert({
//                title: 'Alert!',
//                content: alertLabel + ' not found',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue',
//                    }
//                }
//            });
//        }
//        else {

//            $.ajax({
//                type: "GET",
//                url: baseURL + "FASEntry/GetAgentInfo",
//                data: { "agentNumber": agentNumber, "agentType": tableParams[2] },
//                contentType: "application/json; charset=utf-8",
//                dataType: "json",
//                success: function (data) {
//                    dataValue = data;
//                    if (data.Agent_Name != null && data.Agent_Name != '') {

//                        if ((recordType.substring(0, 2) == "IP" ? ($("#" + fields[5]).val() != "" || $("#" + fields[6]).val() != "" || $("#" + fields[7]).val() != "" || $("#" + fields[8]).val() != "" || $("#" + fields[9]).val() != "" || $("#" + fields[10]).val() != "") : ($("#" + fields[11]).val() != "" || $("#" + fields[2]).val() != ""))) {
//                            $.confirm({
//                                title: 'Confirm!',
//                                type: 'blue',
//                                content: "Do you wish to overwrite the existing agent information?",
//                                buttons: {
//                                    Yes: {
//                                        text: 'Yes',
//                                        btnClass: 'btn-blue',
//                                        action: function () {
//                                            if (recordType.substring(0, 2) == "IP") {
//                                                $("#" + fields[5]).val(data.Agent_Name.trim());
//                                                $("#" + fields[6]).val(data.Phone_Number.trim());
//                                                $("#" + fields[7]).val((data.Address_1 !== null ? data.Address_1 + (data.Address_2 !== null ? ', ' : '') : "") +
//                                                    (data.Address_2 !== null ? data.Address_2 + (data.Address_3 !== null ? ', ' : '') : "") + (data.Address_3 !== null ? data.Address_3 : "").trim());
//                                                $("#" + fields[8]).val(data.City.trim());
//                                                $("#" + fields[9]).val(data.State.trim());
//                                                $("#" + fields[10]).val(data.Zip.trim());
//                                            }
//                                            else {
//                                                $("#" + fields[1]).val(data.Phone_Number != null ? data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4) : "");
//                                                $("#" + fields[2]).val((data.Mail_Code_Description != null ? data.Mail_Code_Description + ' - ' : '') +
//                                                    data.Agent_Name + ', ' + (data.Attention !== null ? "Attn: " + data.Attention + ', ' : "") + (data.Address_1 !== null ? data.Address_1 + ', ' : "") +
//                                                    (data.Address_2 !== null ? data.Address_2 + ', ' : "") + (data.Address_3 !== null ? data.Address_3 + ', ' : "") +
//                                                    (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                                                    (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));
//                                                $("#" + fields[1]).css("border", "");
//                                                $("#err" + fields[1]).text("");
//                                                resolve(true);
//                                                validAgent = true;
//                                            }
//                                        }
//                                    },
//                                    somethingElse: {
//                                        text: 'No',
//                                        btnClass: 'btn-blue',
//                                        action: function () {

//                                        }
//                                    },
//                                }
//                            });
//                        }
//                        else {
//                            if (recordType.substring(0, 2) == "IP") {
//                                $("#" + fields[5]).val(data.Agent_Name.trim());
//                                $("#" + fields[6]).val(data.Phone_Number.trim());
//                                $("#" + fields[7]).val((data.Address_1 !== null ? data.Address_1 + (data.Address_2 !== null ? ', ' : '') : "") +
//                                    (data.Address_2 !== null ? data.Address_2 + (data.Address_3 !== null ? ', ' : '') : "") + (data.Address_3 !== null ? data.Address_3 : "").trim());
//                                $("#" + fields[8]).val(data.City.trim());
//                                $("#" + fields[9]).val(data.State.trim());
//                                $("#" + fields[10]).val(data.Zip.trim());
//                            }
//                            else {
//                                $("#" + fields[1]).val(data.Phone_Number != null ? data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4) : "");
//                                //$("#AgentDescription")
//                                $("#" + fields[2]).val((data.Mail_Code_Description != null ? data.Mail_Code_Description + ' - ' : '') +
//                                    data.Agent_Name + ', ' + (data.Attention !== null ? "Attn: " + data.Attention + ', ' : "") + (data.Address_1 !== null ? data.Address_1 + ', ' : "") +
//                                    (data.Address_2 !== null ? data.Address_2 + ', ' : "") + (data.Address_3 !== null ? data.Address_3 + ', ' : "") +
//                                    (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                                    (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));
//                            }
//                            //$("#AgentPhone")
//                            $("#" + fields[1]).css("border", "");
//                            $("#err" + fields[1]).text("");
//                            resolve(true);
//                            validAgent = true;
//                        }
//                        //$("#AgentPhone")

//                    }
//                    else {

//                        $.alert({
//                            title: 'Alert!',
//                            content: alertLabel + ' not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    //    action: function () {
//                                    //        $("#" + fields[0]).val(""); // $("#AgentNum").val("");
//                                    //        $("#" + fields[1]).val(""); //$("#AgentPhone")
//                                    //        $("#" + fields[2]).val(""); //$("#AgentDescription")
//                                    //    }
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }

//                },
//                error: function () {
//                    resolve(false);
//                    $.alert({
//                        title: 'Alert!',
//                        content: alertLabel + ' not found!', //' ' + agentCaption[1] + 
//                        buttons: {
//                            tryAgain: {
//                                text: 'OK',
//                                btnClass: 'btn-blue',
//                                //action: function () {
//                                //    $("#" + fields[0]).val(""); // $("#AgentNum").val("");
//                                //}
//                            }
//                        }
//                    });
//                }

//            });
//        }
//    });
//    return validAgent;
//}

//function SearchNewIssueCusipTable() {
//    var mCUSIPNumber = $("#NewIssueCusip").val();
//    var dataValue = "";

//    var validNewISsueCusip = false;
//    return new Promise(resolve => {
//        $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
//            dataValue = data;
//            if (mCUSIPNumber == null || mCUSIPNumber == "") {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP not found',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            } else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP Number should have 6 or 9 characters',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//            else if (data.IssuerDescription != null) {
//                resolve(true);

//            } else {
//                resolve(false);
//                $.alert({
//                    title: 'Alert!',
//                    content: 'New Issue CUSIP Not Found!',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//        });
//    });
//    return validNewISsueCusip;
//}

//function SearchWTermsCusipTable() {
//    var mCUSIPNumber = $("#WTermsCusip").val();
//    var dataValue = "";

//    var validWTermsCusip = false;
//    return new Promise(resolve => {
//        $.get(baseURL + "FASEntry/GetCUSIPValues", { searchNumber: mCUSIPNumber }, function (data) {
//            dataValue = data;
//            if (mCUSIPNumber == null || mCUSIPNumber == "") {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP not found',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            } else if (mCUSIPNumber.length != 6 && mCUSIPNumber.length != 9) {
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP Number should have 6 or 9 characters',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//            else if (data.IssuerDescription != null) {
//                resolve(true);

//            } else {
//                resolve(false);
//                $.alert({
//                    title: 'Alert!',
//                    content: 'Warrant Terms CUSIP Not Found!',
//                    buttons: {
//                        tryAgain: {
//                            text: 'OK',
//                            btnClass: 'btn-blue',
//                        }
//                    }
//                });
//            }
//        });
//    });
//}

//function SearchRedemAgentNumTable() {
//    var redemptionNumber = $("#RedemAgentNum").val();
//    var validRedemption = false;

//    var dataValue = "";

//    return new Promise(resolve => {

//        $.ajax({
//            type: "GET",
//            url: baseURL + "FASEntry/GetAgentInfo",
//            data: { "agentNumber": redemptionNumber, "agentType": 1 },
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            success: function (data) {
//                dataValue = data;
//                if (data != null) {
//                    if (data.Agent_Name != null && data.Agent_Name != '') {
//                        validRedemption = true;
//                        resolve(true);
//                    } else if (redemptionNumber == null || redemptionNumber == "") {
//                        validRedemption &= true;
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Redemption agent Number not found',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                    } else {
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Redemption agent Number not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }
//                }
//            },
//            error: function () {
//                resolve(false);
//            }

//        });

//    });
//    return validRedemption;
//}

//async function SearchTrustAgentNumTable() {

//    var trusteeNumber = $("#TrustAgentNum").val();
//    var validTrustee = false;

//    var dataValue = "";

//    return new Promise(resolve => {

//        $.ajax({
//            type: "GET",
//            url: baseURL + "FASEntry/GetAgentInfo",
//            data: { "agentNumber": trusteeNumber, "agentType": 2 },
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            success: function (data) {
//                dataValue = data;
//                if (data != null) {
//                    if (data.Agent_Name != null && data.Agent_Name != '') {
//                        validTrustee = true;
//                        resolve(true);
//                    } else if (trusteeNumber == null || trusteeNumber == "") {
//                        validTrustee &= true;
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Trustee Agent Number not found',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                    } else {
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Trustee Agent Number not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }
//                }
//            },
//            error: function () {
//                resolve(false);
//            }

//        });

//    });
//    return validTrustee;
//}

////Search Information Agent by Number...
//function SearchInformationAgentNum() {
//    var agentNumber = $("#InformationAgentNum").val();
//    var validAgent = false;

//    var dataValue = "";

//    return new Promise(resolve => {
//        if (agentNumber == null || agentNumber == "") {
//            $.alert({
//                title: 'Alert!',
//                content: 'Information Agent Number can not be empty',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue',
//                    }
//                }
//            });
//        }
//        else {


//            $.ajax({
//                type: "GET",
//                url: baseURL + "FASEntry/GetAgentInfo",
//                data: { "agentNumber": agentNumber, "agentType": 1 },
//                contentType: "application/json; charset=utf-8",
//                dataType: "json",
//                success: function (data) {
//                    dataValue = data;
//                    if (data.Agent_Name != null && data.Agent_Name != '') {

//                        $("#InformationAgentPhone").val(data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4));
//                        $("#InformationAgentDescription").val((data.Mail_Code_Description != null ? data.Mail_Code_Description + ' - ' : '') +
//                            data.Agent_Name + ', ' + (data.Attention !== null ? "Attn: " + data.Attention + ', ' : "") + (data.Address_1 !== null ? data.Address_1 + ', ' : "") +
//                            (data.Address_2 !== null ? data.Address_2 + ', ' : "") + (data.Address_3 !== null ? data.Address_3 + ', ' : "") +
//                            (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                            (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));

//                        $("#InformationAgentPhone").css("border", "");
//                        $("#errInformationAgentNum").text("");
//                        resolve(true);
//                        validAgent = true;

//                    } else {

//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Information Agent data not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    action: function () {
//                                        $("#InformationAgentNum").val("");
//                                        $("#InformationAgentPhone").val("");
//                                        $("#InformationAgentDescription").val("");
//                                    }
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }

//                },
//                error: function () {
//                    resolve(false);
//                    $.alert({
//                        title: 'Alert!',
//                        content: 'Information Agent data not found!',
//                        buttons: {
//                            tryAgain: {
//                                text: 'OK',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#InformationAgentNum").val("");
//                                }
//                            }
//                        }
//                    });
//                }

//            });
//        }
//    });
//    return validAgent;

//}
//// Search Information Agent Number Table... 
//function SearchInformationAgentNumTable() {
//    var agentNumber = $("#InformationAgentNum").val();
//    var validAgent = false;

//    var dataValue = "";

//    return new Promise(resolve => {

//        $.ajax({
//            type: "GET",
//            url: baseURL + "FASEntry/GetAgentInfo",
//            data: { "agentNumber": agentNumber, "agentType": 1 },
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            success: function (data) {
//                dataValue = data;
//                if (data != null) {
//                    if (data.Agent_Name != null && data.Agent_Name != '') {
//                        validAgent = true;
//                        resolve(true);
//                    } else if (agentNumber == null || agentNumber == "") {
//                        validAgent &= true;
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Information Agent Number can not be empty',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                    } else {
//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Information Agent Number not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }
//                }
//            },
//            error: function () {
//                resolve(false);
//            }
//        });
//    });
//    return validAgent;
//}

////Search Information Agent by Number...
//function SearchDealerManagerAgentNum() {
//    var agentNumber = $("#InformationAgentNum").val();
//    var validAgent = false;

//    var dataValue = "";

//    return new Promise(resolve => {
//        if (agentNumber == null || agentNumber == "") {
//            $.alert({
//                title: 'Alert!',
//                content: 'Information Agent Number can not be empty',
//                buttons: {
//                    tryAgain: {
//                        text: 'OK',
//                        btnClass: 'btn-blue',
//                    }
//                }
//            });
//        }
//        else {


//            $.ajax({
//                type: "GET",
//                url: baseURL + "FASEntry/GetAgentInfo",
//                data: { "agentNumber": agentNumber, "agentType": 1 },
//                contentType: "application/json; charset=utf-8",
//                dataType: "json",
//                success: function (data) {
//                    dataValue = data;
//                    if (data.Agent_Name != null && data.Agent_Name != '') {

//                        $("#InformationAgentPhone").val(data.Phone_Number.substr(0, 3) + '-' + data.Phone_Number.substr(3, 3) + '-' + data.Phone_Number.substr(6, 4));
//                        $("#InformationAgentDescription").val((data.Mail_Code_Description != null ? data.Mail_Code_Description + ' - ' : '') +
//                            data.Agent_Name + ', ' + (data.Attention !== null ? "Attn: " + data.Attention + ', ' : "") + (data.Address_1 !== null ? data.Address_1 + ', ' : "") +
//                            (data.Address_2 !== null ? data.Address_2 + ', ' : "") + (data.Address_3 !== null ? data.Address_3 + ', ' : "") +
//                            (data.City !== null ? data.City + ', ' : "") + (data.State !== null ? data.State + ', ' : "") +
//                            (data.Country !== null ? data.Country + ' ' : "") + (data.Zip !== null ? data.Zip + ' ' : ""));

//                        $("#InformationAgentPhone").css("border", "");
//                        $("#errInformationAgentNum").text("");
//                        resolve(true);
//                        validAgent = true;

//                    } else {

//                        $.alert({
//                            title: 'Alert!',
//                            content: 'Information Agent data not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                    action: function () {
//                                        $("#InformationAgentNum").val("");
//                                        $("#InformationAgentPhone").val("");
//                                        $("#InformationAgentDescription").val("");
//                                    }
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }

//                },
//                error: function () {
//                    resolve(false);
//                    $.alert({
//                        title: 'Alert!',
//                        content: 'Information Agent data not found!',
//                        buttons: {
//                            tryAgain: {
//                                text: 'OK',
//                                btnClass: 'btn-blue',
//                                action: function () {
//                                    $("#InformationAgentNum").val("");
//                                }
//                            }
//                        }
//                    });
//                }

//            });
//        }
//    });
//    return validAgent;

//}
//// Search Information Agent Number Table... 
//function SearchAgentNumTable(fieldName, fieldCaption) {
//    var agentNumber = $("#" + fieldName).val();
//    var validAgent = false;
//    var tableCaption = fieldCaption.replaceAll("Num", "").split(/(?=[A-Z])/)
//    var caption = "";
//    $.each(tableCaption, function (i) {
//        caption += tableCaption[i] + " ";
//    });


//    var dataValue = "";

//    return new Promise(resolve => {

//        $.ajax({
//            type: "GET",
//            url: baseURL + "FASEntry/GetAgentInfo",
//            data: { "agentNumber": agentNumber, "agentType": 2 },
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            success: function (data) {
//                dataValue = data;
//                if (data != null) {
//                    if (data.Agent_Name != null && data.Agent_Name != '') {
//                        validAgent = true;
//                        resolve(true);
//                    } else if (agentNumber == null || agentNumber == "") {
//                        validAgent &= true;
//                        $.alert({
//                            title: 'Alert!',
//                            content: caption + 'Number not found',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                    } else {
//                        $.alert({
//                            title: 'Alert!',
//                            content: caption + 'Number not found!',
//                            buttons: {
//                                tryAgain: {
//                                    text: 'OK',
//                                    btnClass: 'btn-blue',
//                                }
//                            }
//                        });
//                        resolve(false);
//                    }
//                }
//            },
//            error: function () {
//                resolve(false);
//            }
//        });
//    });
//    return validAgent;
//}

function parseJsonTimeString(jsonDateString) {
    var dateValue = moment(jsonDateString).format("MM-DD-YYYY").toUpperCase();
    if (dateValue == "01-01-0001" || dateValue == "INVALID DATE" || typeof jsonDateString == "undefined") {
        return "";
    } else {
        return moment(jsonDateString).format("HH:mm");
    }
}

function parseCustomDateFormat(inputDate) {
    var months = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
    };

    // Split the input date string into components
    var dateComponents = inputDate.split(/\s+/);

    // Extract components
    var month = months[dateComponents[0]];
    var day = parseInt(dateComponents[1], 10);
    var year = parseInt(dateComponents[2], 10);
    var timeComponents = dateComponents[3].split(':');
    var hours = parseInt(timeComponents[0], 10);
    var minutes = parseInt(timeComponents[1], 10);

    // Adjust hours for AM/PM
    if (dateComponents[4] === 'PM' && hours !== 12) {
        hours += 12;
    } else if (dateComponents[4] === 'AM' && hours === 12) {
        hours = 0;
    }

    // Create a new Date object
    var parsedDate = new Date(year, month, day, hours, minutes);

    // Check if the date is valid
    if (isNaN(parsedDate.getTime())) {
        return "Invalid Date";
    }

    // Format the date in MM-DD-YYYY format
    var formattedDate =
        ('0' + (parsedDate.getMonth() + 1)).slice(-2) + '-' +
        ('0' + parsedDate.getDate()).slice(-2) + '-' +
        parsedDate.getFullYear();

    return formattedDate;
}


///
