sap.ui.define(["sap/ui/core/format/NumberFormat", "sap/ui/core/format/DateFormat"], function (NumberFormat, DateFormat) {
    "use strict";
    var oFormat = NumberFormat.getFloatInstance({
        "maxFractionDigits": 3,
        "minFractionDigits": 3,
        "groupingEnabled": true,  // grouping is enabled
        "groupingSeparator": ',', // grouping separator is '.'
        "groupingSize": 3,        // the amount of digits to be grouped (here: thousand)
        "decimalSeparator": "."   // the decimal separator must be different from the grouping separator
    });
    var oFormatObs = NumberFormat.getFloatInstance({
        "maxFractionDigits": 4,
        "minFractionDigits": 4,
        "groupingEnabled": true,  // grouping is enabled
        "groupingSeparator": ',', // grouping separator is '.'
        "groupingSize": 3,        // the amount of digits to be grouped (here: thousand)
        "decimalSeparator": "."   // the decimal separator must be different from the grouping separator
    });
    var floatType = new sap.ui.model.type.Float({
        groupingEnabled: true,
        groupingSeparator: ",",
        minFractionDigits: 2
    });
    var formatComma = {
        groupingEnabled: true, minIntegerDigits: 1, maxIntegerDigits: 99,
        minFractionDigits: 0, maxFractionDigits: 3,
        groupingSeparator: ",",
        decimalSeparator: "."
    };
    var formatComma2Digit = {
        groupingEnabled: true, minIntegerDigits: 1, maxIntegerDigits: 99,
        minFractionDigits: 0, maxFractionDigits: 2,
        groupingSeparator: ",",
        decimalSeparator: "."
    };
    var formatComma1Digit = {
        groupingEnabled: true, minIntegerDigits: 1, maxIntegerDigits: 99,
        minFractionDigits: 0, maxFractionDigits: 1,
        groupingSeparator: ",",
        decimalSeparator: "."
    };
    var formatComma2 = {
        groupingEnabled: true, minIntegerDigits: 1, maxIntegerDigits: 99,
        minFractionDigits: 0, maxFractionDigits: 0,
        groupingSeparator: ",",
    };

    return {
        FormatZeroMatCode: function (sVal) {
            if(sVal){
                 sVal = sVal.replace(/^0+/, "");
            }
            return sVal;
          },

        formatActivity:function(sTECO,sState){
            if(sTECO === "TECO" || sTECO === "CLSD"){
              return false
            }else{
                if(sState === false){
                    return true
                }else if(sState === true){
                    return false
                }
            }
        },
        formatFillbatch:function(sTECO,sState){
            if(sTECO === "TECO" || sTECO === "CLSD"){
              return false
            }else{
                return sState;
                // if(sState === false){
                //     return true
                // }else if(sState === true){
                //     return false
                // }
            }

        },
        formatBtnType:function(sTECO){
            if(sTECO){
            var setTableType = (sTECO !== 'TECO' && sTECO !== 'CLSD') ? "DetailAndActive" : "Inactive";
            
                return setTableType
            }else{
                return "Inactive"
            }
            // if(sTECO === "TECO" || sTECO === "CLSD"){
            // //   return false
            // }else{
            //     if(sState === false){
            //         return true
            //     }else if(sState === true){
            //         return false
            //     }
            // }
        },
        formatDisplayActivity:function(sState){
            return sState;
        },
        forMatUDCode:function(sDA,sUDCode,sUDDes){
            if(sUDCode === "" || sUDCode.length === 0){
                return sDA +" (Result -)";
            }else{
                return sDA + " ("+sUDCode +" "+sUDDes+")";
            }

        },
        visibleDA: function (sPCode) {
            if (sPCode) {
              if (sPCode.startsWith('I') || sPCode.startsWith('S') || sPCode.startsWith('R')) {
                
                return true;
              } else {
                return false;
              }
            } else {
              return false;
            }
          },
        formatActivityBatch: function(sOrderStatus,sOrderType,sMRPController,sState){
            if(sOrderStatus === "TECO" || sOrderStatus === "CLSD"){
              return false;
            }else{
                if(sState === false){
                    if(sOrderType === "FL01"){
                        if(sMRPController){
                          if(sMRPController.startsWith("I") || sMRPController.startsWith("R")){
                            return true;
                          }else{
                            return false; 
                          }
                        }
                        
            
                      }else{
                        return false;
                      }
                }else if(sState === true){
                    return false
                }
            }
          },

        FormatCurrency: function (sVal) {
            return oFormat.format(parseFloat(sVal));
        },
        FormatCurrencyObs: function (sVal) {
            return oFormatObs.format(parseFloat(sVal));
        },

        
        formatComma: function () {
            return formatComma;
        },
        formatComma2Digit: function () {
            formatComma1Digit
            return formatComma2Digit;
        },
        formatComma1Digit: function () {
            
            return formatComma1Digit;
        },
        formatCommaWithOutDecimal: function () {
            return formatComma2;
        },
        formatConstraint: function () {
            return {
                minimum: 1,
                maximum: 99
            };
        },
        formateDecimal: function (sVal) {
            
            var formattedValue = floatType.formatValue(sVal, "string");
            return formattedValue;
        },
        DateFormat: function (vDate) {
            var oDateFormat = DateFormat.getInstance({
                pattern: "yyyyMMdd",
                style: "medium",
            });

            return oDateFormat.format(vDate);
        },
        DateFormat2: function (vDate) {
            var oDateFormat = DateFormat.getDateInstance({
                pattern: "yyyy-MM-dd",
            });
            return oDateFormat.format(vDate);
        },
        DateFormat3: function (vDate) {
            var oDateFormat = DateFormat.getDateInstance({
                pattern: "yyyyMMdd",
            });
            return oDateFormat.format(vDate);
        },
        calculateDateRanges: function (inputDate) {
            const date = new Date(inputDate);
            const year = date.getFullYear();
            const month = date.getMonth();
            const dayOfWeek = date.getDay();
            const currentDate = new Date(date);
            var result = {
                TODAY: [new Date()],
                YESTERDAY: [new Date(currentDate.setDate(date.getDate() - 1))],
                TOMORROW: [new Date(currentDate.setDate(date.getDate() + 1))],
                FIRSTDAYWEEK: [
                    new Date(currentDate.setDate(date.getDate() - dayOfWeek)),
                ],
                LASTDAYWEEK: [
                    new Date(currentDate.setDate(date.getDate() + 6 - dayOfWeek)),
                ],
                FIRSTDAYMONTH: [new Date(year, month, 1)],
                LASTDAYMONTH: [new Date(year, month + 1, 0)],
                FIRSTDAYQUARTER: [new Date(year, Math.floor(month / 3) * 3, 1)],
                LASTDAYQUARTER: [new Date(year, Math.floor(month / 3) * 3 + 3, 0)],
                FIRSTDAYYEAR: [new Date(year, 0, 1)],
                LASTDAYYEAR: [new Date(year, 11, 31)],
                YEARTODATE: [new Date(year, 0, 1)],
                DATETOYEAR: [new Date(year, 11, 31)],
                LASTWEEKS: [new Date(currentDate.setDate(date.getDate() - 7))],
                LASTMONTHS: [new Date(year, month - 1, date.getDate())],
                LASTQUARTERS: [new Date(year, month - 3, date.getDate())],
                LASTYEARS: [new Date(year - 1, month, date.getDate())],
                NEXTDAYS: [new Date(currentDate.setDate(date.getDate() + 1))],
                NEXTWEEKS: [new Date(currentDate.setDate(date.getDate() + 7))],
                NEXTMONTHS: [new Date(year, month + 1, date.getDate())],
                NEXTQUARTERS: [new Date(year, month + 3, date.getDate())],
                NEXTYEARS: [new Date(year + 1, month, date.getDate())],
                TODAYFROMTO: [
                    new Date(year, month, date.getDate(), 0, 0, 0),
                    new Date(year, month, date.getDate(), 23, 59, 59),
                ],
                THISWEEK: [
                    new Date(currentDate.setDate(date.getDate() - dayOfWeek)),
                    new Date(currentDate.setDate(date.getDate() + 6 - dayOfWeek)),
                ],
                LASTWEEK: [
                    new Date(currentDate.setDate(date.getDate() - dayOfWeek - 7)),
                    new Date(currentDate.setDate(date.getDate() - dayOfWeek - 1)),
                ],
                NEXTWEEK: [
                    new Date(currentDate.setDate(date.getDate() + 7 - dayOfWeek)),
                    new Date(currentDate.setDate(date.getDate() + 13 - dayOfWeek)),
                ],
                THISMONTH: [new Date(year, month, 1), new Date(year, month + 1, 0)],
                LASTMONTH: [new Date(year, month - 1, 1), new Date(year, month, 0)],
                NEXTMONTH: [new Date(year, month + 1, 1), new Date(year, month + 2, 0)],
                THISQUARTER: [
                    new Date(year, Math.floor(month / 3) * 3, 1),
                    new Date(year, Math.floor(month / 3) * 3 + 3, 0),
                ],
                LASTQUARTER: [
                    new Date(year, Math.floor(month / 3) * 3 - 3, 1),
                    new Date(year, Math.floor(month / 3) * 3, 0),
                ],
                NEXTQUARTER: [
                    new Date(year, Math.floor(month / 3) * 3 + 3, 1),
                    new Date(year, Math.floor(month / 3) * 3 + 6, 0),
                ],
                QUARTER1: [new Date(year, 0, 1), new Date(year, 2, 31)],
                QUARTER2: [new Date(year, 3, 1), new Date(year, 5, 30)],
                QUARTER3: [new Date(year, 6, 1), new Date(year, 8, 30)],
                QUARTER4: [new Date(year, 9, 1), new Date(year, 11, 31)],
                THISYEAR: [new Date(year, 0, 1), new Date(year, 11, 31)],
                LASTYEAR: [new Date(year - 1, 0, 1), new Date(year - 1, 11, 31)],
                NEXTYEAR: [new Date(year + 1, 0, 1), new Date(year + 1, 11, 31)],
            };
            return result;
        },
    };
});
