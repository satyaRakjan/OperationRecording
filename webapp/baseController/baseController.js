sap.ui.define([], function () {

    return {
        getDataModel: function (sDialog, sType, sIndex) {
            var getModel;
            if (sType === "addNew") {
                if (sDialog.getModel("dialog")) {
                    getModel = sDialog.getModel("dialog");
                    return getModel.getProperty("/listItem/" + sIndex);

                } else {
                    getModel = sDialog.getModel();
                    console.log(getModel)
                    return getModel.getProperty("/");

                }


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
            if (sType === "addNew") {
                if (sDialog.getModel("dialog")) {
                    getModel = sDialog.getModel("dialog");
                    getModel.setProperty("/listItem/" + sIndex + "/" + sField, sVal);
                } else {
                    getModel = sDialog.getModel();
                    getModel.setProperty("/" + sField, sVal);
                }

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
            if (sTranType === "02") {
                path = "/" + sPath;
            } else {
                if (sType === "addNew") {
                    path = "dialog>" + sPath;
                } else {
                    path = "/" + sPath;
                }
            }

            return path;
        },
    };
});
