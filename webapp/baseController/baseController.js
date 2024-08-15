sap.ui.define([], function () {

    return {
        getDataModel: function (sDialog, sType, sIndex) {
            var getModel;
            if (sType === "addNew" || sType === "New") {
                if (sDialog.getModel("dialog")) {
                    getModel = sDialog.getModel("dialog");
                    return getModel.getProperty("/listItem/" + sIndex);

                } else {
                    getModel = sDialog.getModel();
                    return getModel.getProperty("/");
                }
            } else if (sType === "addMany" || sType === "Many") {
                getModel = sDialog.getModel("dialog");
                return getModel.getProperty("/listItem/" + sIndex);

            } else if (sType === "Edit") {
                getModel = sDialog.getModel();
                return getModel.getProperty("/");
            } else if (sType === "EditPath") {
                getModel = sDialog.getModel("dialog");
                return getModel.getProperty(sIndex + "/");
            }
        },
        upDateModel: function (sDialog, sType, sIndex, sField, sVal) {
            var getModel;
            if (sType === "addNew"  || sType === "New" ) {
                if (sDialog.getModel("dialog")) {
                    getModel = sDialog.getModel("dialog");
                    getModel.setProperty("/listItem/" + sIndex + "/" + sField, sVal);
                } else {
                    getModel = sDialog.getModel();
                    getModel.setProperty("/" + sField, sVal);
                }

            } else if (sType === "addMany" || sType === "Many") {
                
                
                getModel = sDialog.getModel("dialog");
                
                getModel.setProperty("/listItem/" + sIndex + "/" + sField, sVal);
            } else if (sType === "Edit") {
                getModel = sDialog.getModel();
                getModel.setProperty("/" + sField, sVal);
            } else if (sType === "EditPath") {
                getModel = sDialog.getModel("dialog");
                getModel.setProperty(sIndex + "/" + sField, sVal);
            }
        },
        formatPath: function (sTranType, sType, sPath) {
            var path;
            if (sTranType === "02" || sTranType === "05") {
                path = "/" + sPath;
            } else if (sTranType === "01") {
                if (sType === "addMany") {
                    path = "dialog>" + sPath;
                } else {
                    path = "/" + sPath;
                }
            } else {
                if (sType === "addNew") {
                    path = "dialog>" + sPath;
                } else {
                    path = "/" + sPath;
                }
            }

            return path;
        },
        convertUom: async function (sModel, sPoCode, sPlant, sBatch, sUnitIn, sUnitOut, sQty,sDen,sDV
        ) {
            
            try {
                
                var encodedsQty = encodeURIComponent(sQty + "m");
                var TempDegree = encodeURIComponent(0 + "m");
                var Den = encodeURIComponent(sDen + "m");
                if (sBatch && sBatch.toUpperCase() === "N/A") {
                    return 0.000;
                } else {
                    var getConvertQty = new Promise((resolve, reject) => {
                        var setPath =
                            "/ConvertUoMSet(ProductCode='" +
                            encodeURIComponent(String(sPoCode)) +
                            "',Plant='" +
                            encodeURIComponent(String(sPlant)) +
                            "',Batch='" +
                            encodeURIComponent(String(sBatch)) +
                            "',UoMIn='" +
                            encodeURIComponent(String(sUnitIn)) +
                            "',UoMOut='" +
                            encodeURIComponent(String(sUnitOut)) +
                            "',QuantityIn=" +
                            encodedsQty +
                            ",TempDegree=" +
                            TempDegree +
                            ",Density=" +
                            Den +
                            ",DenDV=" +
                            sDV +
                            ")";
                            console.log(setPath)
                        sModel.read(setPath, {
                            method: "GET",
                            success: (oData) => {
                                console.log(oData)
                                resolve(oData.QuantityOut);
                            },
                            error: (oError) => {
                                console.log(oError)
                                reject(0.000);
                            },
                        });
                    });
                    var result = await getConvertQty;

                    return result;
                }


            } catch {
                return 0.000
            }

        },
    };
});
