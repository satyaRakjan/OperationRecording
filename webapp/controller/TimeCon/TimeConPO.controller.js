sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/Label",
    "sap/m/Input",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/core/Fragment",
    "zppe0021/controller/TimeCon/component/TimeConForm",
    "sap/ui/model/Sorter",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/MessageBox",
    "zppe0021/baseController/formatDateInput",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    Label,
    Input,
    FormContainer,
    FormElement,
    Fragment,
    TimeConForm,
    Sorter,
    library,
    Message,
    MessageBox,
    formatDateInput
  ) {
    "use strict";

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.TimeCon.TimeConPO", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();

        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          TimeCon: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          messageNoti: [],
        });
        this.getView().setModel(oModel, "TimeConPO");
        this.oRouter
          .getRoute("RouteTimeConPO")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();
        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchDialog = Fragment.load({
          id: this.createId("BatchDialog"),
          name: "zppe0021.view.fragment.batchDialog",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._addBatchDialog = Fragment.load({
          id: this.createId("addBatchDialog"),
          name: "zppe0021.view.fragment.addBatch",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._PostDateDialog = Fragment.load({
          id: this.createId("PostingDateDialog"),
          name: "zppe0021.view.fragment.PostingDate",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._Operation = oEvent.getParameter("arguments").PC;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._ListPO = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ListPOModel");
        this._PassDB = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("ObjModel");

        console.log(this._PassDB);
        this._onClearMsg();
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableTimeConPO");
        this.getTable.setBusy(true);

        var oModel = this.getView().getModel("TimeConPO");
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("Operation", "EQ", this._PassDB.Operation),
        ];

        oModel.setProperty("/PO", this._POId);
        oModel.setProperty("/POInfo", this._ListPO);
        oModel.setProperty("/TimeCon", this._PassDB);
        var getOdata = this.fetchOdata("ConfirmationListSet", oFilter);
        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];
              console.log(oDataCopie);
              this.getTable.setBusy(false);
              var ComponentTemp = oModel.getProperty("/ComponentTemp");
              var Order = this._POId,
                Operation = this._PassDB.Operation,
                filterTemp = ComponentTemp.filter(function (component) {
                  return (
                    component.Order === Order &&
                    component.Operation === Operation
                  );
                });
              var addTempToDataCopie = [...oDataCopie].concat([...filterTemp]);
              oModel.setProperty("/ComponentList", addTempToDataCopie);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              var result = { Filter: oFilter, Data: oData };
              resolve(result);
            },
            error: (oError) => {
              MessageBox.error(oError);
              console.error(oError);
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData) => {
              oData.ConfirmationItem.results.forEach((item) => {
                var message = {
                  title: "ItemNo: " + item.ItemNo,
                  subtitle: "",
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description: " ItemNo: " + item.ItemNo + msg + "สำเร็จ",
                };
                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.log(oError);
              reject(
                new Message({
                  message: "Error ",
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                })
              );
            },
          });
        });
      },
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableGI = this.getView().byId("tableGI");
        var oBinding = tableGI.getBinding("items");
        var oSorter = [new Sorter("Material", false)];
        oBinding.sort(oSorter);
      },

      FormatCostCenter: function (sVal) {
        if (sVal !== undefined) {
          sVal = sVal.replace(/^0+/, "");
        }
        return sVal;
      },
      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      _handleAdd: function (oEvent) {
        var setoBJ = {
          Order: this._PassDB.Order,
          Operation: this._PassDB.Operation,
          ItemNo: this.generateRunningItemNo(),
          Plant: this._Plant,
          WorkCenter: this._PassDB.WorkCenter,
          Confirmation: "0000000000",
          OrderType: "",
          MRPController: "",
          ExeStartDate: this.JSFormatDate(this._SchedDate),
          ExeStartTime: this._formatTime("00:00:00"),
          ExeEndDate: this.JSFormatDate(this._SchedDate),
          ExeEndTime: this._formatTime("00:00:00"),
          BreakTime: "0",
          BreakTimeUnit: "MIN",
          PostingDate: "0000-00-00",
          temp: true,
        };
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(setoBJ);

        var oDialogModel = new JSONModel(setoBJ);

        batchForm.removeAllFormContainers();
        var fContainer;
        Object.entries(getFormat).forEach(([key, val]) => {
          if (val.header == false) {
            fContainer = new FormContainer({
              formElements: val.element,
            });
          } else {
            fContainer = new FormContainer({
              title: val.header,
              formElements: val.element,
            });
          }

          batchForm.addFormContainer(fContainer);
        });
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );
      },
      _onAddNewBatch: function (event) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New");
      },
      _onSaveBatchchange: function (event) {
        // this.getView().getModel("TimeConPO").refresh(true);
        // this.oBatchDialog.close();
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit");
      },
      _checkValidate: function (sForm, sType) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var BatchObj = batchDialogModel.getObject("/");
        BatchObj.BreakTime = parseFloat(BatchObj.BreakTime);

        var oModel = this.getView().getModel("TimeConPO");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        var StartDate = this._FormElement(sForm, 1, 0);
        var StartTime = this._FormElement(sForm, 1, 1);
        var EndDate = this._FormElement(sForm, 2, 0);
        var EndTime = this._FormElement(sForm, 2, 1);
        var BreakTime = this._FormElement(sForm, 2, 2);
        // console.log(BreakTime);

        console.log(BatchObj);
        if (BatchObj.StartDate === "") {
          StartDate.setValueState("Error");
          StartDate.setValueStateText("โปรดระบุ Start Date");
          checkValidate.push(false);
        } else {
          StartDate.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.ExeStartTime === null) {
          StartTime.setValueState("Error");
          StartTime.setValueStateText("โปรดระบุ Start Time");
          checkValidate.push(false);
        } else {
          var setStartDate = new Date(BatchObj.ExeStartDate);
          setStartDate.setMilliseconds(BatchObj.ExeStartTime.ms);

          StartTime.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.EndDate === "") {
          EndDate.setValueState("Error");
          EndDate.setValueStateText("โปรดระบุ End Date");
          checkValidate.push(false);
        } else {
          EndDate.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.ExeEndTime === null) {
          EndTime.setValueState("Error");
          EndTime.setValueStateText("โปรดระบุ Start Time");
          checkValidate.push(false);
        } else {
          var setEndDate = new Date(BatchObj.ExeEndDate);
          setEndDate.setMilliseconds(BatchObj.ExeEndTime.ms);

          if (setStartDate.getTime() == setEndDate.getTime()) {
            EndTime.setValueState("Error");
            EndTime.setValueStateText(
              "Start Date/Time และ Finished Date/Time ไม่ควรเท่ากัน"
            );
            checkValidate.push(false);
          } else if (setEndDate.getTime() < setStartDate.getTime()) {
            EndTime.setValueState("Error");
            EndTime.setValueStateText(
              "Finished Date/Time ไม่ควรน้อยกว่า Start Date/Time"
            );
            checkValidate.push(false);
          } else {
            EndTime.setValueState("None");
            checkValidate.push(true);
          }
          // EndTime.setValueState("None");
          // checkValidate.push(true);
        }

        if (isNaN(BatchObj.BreakTime) || BatchObj.BreakTime < 0) {
          BreakTime.setValueState("Error");
          BreakTime.setValueStateText("โปรดระบุ Break Time");
          checkValidate.push(false);
        } else {
          BreakTime.setValueState("None");
          checkValidate.push(true);
        }

        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("TimeConPO");
            oModel.setProperty(getPath, BatchObj);
          } else if (sType === "New") {
            ComponentList.push(BatchObj);
            ComponentTemp.push(BatchObj);
          }

          oModel.refresh(true);
          this.oBatchDialog.close();
        }
      },
      _FormElement: function (SForm, sIndex1, sIndex2) {
        console.log(SForm);
        // console.log(batchForm.getAggregation("formContainers"));
        var feildElement = SForm.getAggregation("formContainers")
          [sIndex1].getAggregation("formElements")
          [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },
      _onCancelBatchchange: function (sEvent) {
        this.oBatchDialog.close();
      },
      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      JSFormatDate: function (sDate) {
        var year = sDate.substring(0, 4);
        var month = sDate.substring(4, 6);
        var day = sDate.substring(6, 8);

        return `${year}-${month}-${day}`;
      },
      generateRunningItemNo: function () {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("TimeConPO");
        var getListItem = oModel.getProperty("/ComponentList");
        // var filteredMaterial = getListItem.filter(
        //   (item) => item.Material === oMaterial
        // );
        getListItem.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });

        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");
        console.log(runningItemNo);
        // this.oBatchDialog.getModel().setProperty("/ItemNo", runningItemNo);
        return runningItemNo;
      },
      highlightFormatter: function (sGI, sTemp) {
        console.log(sTemp);
        if (sTemp == true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI !== "0000000000") {
            return sap.ui.core.MessageType.Success;
          } else {
            return sap.ui.core.MessageType.Warning;
          }
        }
      },
      statusFormatter: function (sGI, sTemp) {
        if (sTemp == true) {
          return "New";
        } else {
          if (sGI !== "0000000000") {
            return "Approved";
          } else {
            return "Pending";
          }
        }
      },
      // highlightFormatter: function (sGI) {
      //   if (sGI !== "0000000000") {
      //     return sap.ui.core.MessageType.Success;
      //   } else {
      //     return sap.ui.core.MessageType.Warning;
      //   }
      // },
      // statusFormatter: function (sGI) {
      //   if (sGI !== "0000000000") {
      //     return "Approved";
      //   } else {
      //     return "Pending";
      //   }
      // },
      _formatTime: function (sEvent) {
        console.log(sEvent);
        // Split the time string into hours, minutes, and seconds
        const [hours, minutes, seconds] = sEvent.split(":").map(Number);

        // Calculate the numeric representation (milliseconds since midnight)
        const numericValue = (hours * 3600 + minutes * 60 + seconds) * 1000;

        // Construct the Edm.Time object
        const edmTime = {
          ms: numericValue,
          __edmType: "Edm.Time",
        };
        console.log(edmTime);
        return edmTime;
      },
      _formatProcessTime: function (
        sStartDate,
        sStartTime,
        sEndDate,
        sEndTime,
        BreakTime
      ) {
        if (sStartDate !== undefined) {
          var getStartDate = this._convertDate(sStartDate);
          var getStarTime = this._convertTime(sStartTime);
          var getEndDate = this._convertDate(sEndDate);
          var getEndTime = this._convertTime(sEndTime);
          var fullSDate = new Date(
            getStartDate.year,
            getStartDate.month,
            getStartDate.day,
            getStarTime.hours,
            getStarTime.minutes,
            getStarTime.seconds
          );

          var fullEDate = new Date(
            getEndDate.year,
            getEndDate.month,
            getEndDate.day,
            getEndTime.hours,
            getEndTime.minutes,
            getEndTime.seconds
          );
          if (isNaN(BreakTime)) {
            BreakTime = 0;
          }
          var getBreak = BreakTime * 60000;

          var timeDifferenceMs =
            new Date(fullEDate) - new Date(fullSDate) - getBreak;
          var hours = Math.floor(timeDifferenceMs / (1000 * 60 * 60));
          var minutes = Math.floor(
            (timeDifferenceMs % (1000 * 60 * 60)) / (1000 * 60)
          );

          return hours + " H, " + minutes + " MIN ";
        } else {
          return 0;
        }
      },
      _convertDate: function (oDate) {
        const dateParts = oDate.split("-").map(Number);
        const year = dateParts[0];
        const month = dateParts[1] - 1; // Month is 0-indexed
        const day = dateParts[2];
        return { day: day, month: month, year: year };
      },
      _convertTime: function (oTime) {
        const milliseconds = oTime.ms;
        const hours = Math.floor(milliseconds / 3600000);
        const minutes = Math.floor((milliseconds % 3600000) / 60000);
        const seconds = Math.floor((milliseconds % 60000) / 1000);
        return { hours: hours, minutes: minutes, seconds: seconds };
      },

      _handleDelete: function (oEvent) {
        var TimeConPOPage = this.getView().byId("TimeConPO"),
          tableTimeConPO = this.getView().byId("tableTimeConPO"),
          footerState = TimeConPOPage.getShowFooter() ? false : true;
        TimeConPOPage.setShowFooter(footerState);

        tableTimeConPO.setMode("Delete");
        if (footerState == false) {
          tableTimeConPO.setMode("None");
        }
      },
      onChange: function (oEvent) {
        var batchDialogModel;
        if (this.oBatchDialog) {
          batchDialogModel = this.oBatchDialog.getModel();
        } else if (this.oAddBatchDialog) {
          batchDialogModel = this.oAddBatchDialog.getModel();
        }
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        batchDialogModel.setProperty("/BreakTime", sNewValue);
      },

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Processing Time(" + count + ")");
      },
      _handlePost: function (oEvent) {
        this._PostDateDialog.then(
          function (oDialog) {
            Fragment.byId(
              this.createId("PostingDateDialog"),
              "PostingDate"
            ).setDateValue(new Date());
            this.oBatchDialog = oDialog;
            oDialog.open();
          }.bind(this)
        );
      },
      _ConfirmPostDate: function (oEvent) {
        this.oBatchDialog.close();
        this._handleUpdateOdata("Post");
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
      },
      _handleUpdateOdata: async function (sType) {
        var tableTimeConPO = this.getView().byId("tableTimeConPO");
        var aSelectedItems = tableTimeConPO.getItems();
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        var postlist = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("TimeConPO");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };

          copieObject.PostingDate = formatDateInput.DateFormat2(PostDate);
          console.log(copieObject.PostingDate);
          copieObject.BreakTime = copieObject.BreakTime.toString();
          if (copieObject.temp == true) {
            const indexTemp = ComponentTemp.findIndex((obj) =>
              Object.entries(copieObject).every(
                ([key, value]) => obj[key] === value
              )
            );

            ComponentTemp.splice(indexTemp, 1);
            delete copieObject.temp;
          }

          postlist.push(copieObject);
        });

        if (postlist.length > 0) {
          var result = await that.createOdata(
            "ConfirmationListSet",
            { ConfirmationItem: postlist },
            "Post"
          );
          result.forEach((msg, index) => {
            getNotis.push(msg);
            that._handleRefresh(oModel);
          });
        }
      },
      onDelete: function (oEvent) {
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getpath = getDelete.getBindingContext("TimeConPO").getObject();
        var oModel = this.getView().getModel("TimeConPO");
        var ComponentList = oModel.getProperty("/ComponentList");
        var that = this;
        MessageBox.warning("คุณแน่ใจที่จะลบรายการ" + getpath.ItemNo, {
          actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
          emphasizedAction: MessageBox.Action.OK,
          onClose: function (sAction) {
            if (sAction === "OK") {
              var iIndexToRemove = ComponentList.findIndex(function (item) {
                return item === getpath;
              });
              if (iIndexToRemove !== -1) {
                ComponentList.splice(iIndexToRemove, 1);

                oModel.setProperty("/ComponentList", ComponentList);
              }

              oModel.refresh(true);
            }
          },
        });
      },
      _handleRefresh: function (oModel) {
        oModel.refresh(true);
        this._refreshView();
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _onCancelButtonPress: function (sEvent) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();
        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      _handleCancel: function (oEvent) {
        var TimeConPOPage = this.getView().byId("TimeConPO"),
          tableTimeConPO = this.getView().byId("tableTimeConPO"),
          footerState = TimeConPOPage.getShowFooter() ? false : true;
        TimeConPOPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);

        tableTimeConPO.setMode("None");
      },

      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("TimeConPO");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );

        var getFormat = this._setFormatForm(oCell);

        var oDialogModel = new JSONModel({ ...oCell.getObject() });

        batchForm.removeAllFormContainers();
        var fContainer;
        Object.entries(getFormat).forEach(([key, val]) => {
          if (val.header == false) {
            fContainer = new FormContainer({
              formElements: val.element,
            });
          } else {
            fContainer = new FormContainer({
              title: val.header,
              formElements: val.element,
            });
          }

          batchForm.addFormContainer(fContainer);
        });
        this._BatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.setModel(oCell.sPath, "Path");
            oDialog.open();
          }.bind(this)
        );
      },
      _setFormatForm: function (oContext) {
        var result = TimeConForm.findFormName();
        var fElements = [];
        var element;
        var FormEML = [];
        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext);
          FormEML.push(element);
          fElements.push({
            header: value.headerText,
            element: element,
          });
        });
        const transformedArray = [];
        for (const item of fElements) {
          const existingGroup = transformedArray.find(
            (group) => group.header === item.header
          );

          if (existingGroup) {
            existingGroup.element.push(item.element);
          } else {
            transformedArray.push({
              header: item.header,
              element: [item.element],
            });
          }
        }
        return transformedArray;
      },
      _detectBidingID: function (oValForm, oContext) {
        var result;
        // var that = this;
        switch (oValForm.valueID) {
          case "ExeStartDate":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.DatePicker({
                  value: {
                    path: "/ExeStartDate",
                  },
                  type: "sap.ui.model.type.Date",
                  valueFormat: "yyyy-MM-dd",
                  formatOptions: {
                    source: {
                      pattern: "yyyy-MM-dd",
                    },
                  },
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "ExeStartTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.TimePicker({
                  value: {
                    path: "/ExeStartTime",
                    type: "sap.ui.model.odata.type.Time",
                  },
                  valueFormat: "HH:mm:ss",
                  displayFormat: "HH:mm",
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "ExeEndDate":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.DatePicker({
                  value: {
                    path: "/ExeEndDate",
                  },
                  minDate: {
                    path: "/ExeStartDate",
                    formatter: function (sValue) {
                      if (sValue !== undefined) {
                        return new Date(sValue);
                      }
                      // return parseFloat(sValue);
                    },
                  },
                  type: "sap.ui.model.type.Date",
                  valueFormat: "yyyy-MM-dd",
                  formatOptions: {
                    source: {
                      pattern: "yyyy-MM-dd",
                    },
                  },
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "ExeEndTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.TimePicker({
                  value: {
                    path: "/ExeEndTime",
                    type: "sap.ui.model.odata.type.Time",
                  },
                  valueFormat: "HH:mm:ss",
                  displayFormat: "HH:mm",
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "BreakTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/BreakTime",
                    formatter: function (sValue) {
                      return parseInt(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  description: "Min",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "Total":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  // enabled: setEnable,
                  value: {
                    // {
                    parts: [
                      {
                        path: "/ExeStartDate",
                      },
                      {
                        path: "/ExeStartTime",
                      },
                      {
                        path: "/ExeEndDate",
                      },
                      {
                        path: "/ExeEndTime",
                      },
                      {
                        path: "/BreakTime",
                      },
                    ],
                    formatter: this._formatProcessTime.bind(this),
                  },
                  enabled: false,
                }),
              ],
            });
            break;
          case "actualWC":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [new Input({})],
            });
            break;
          case "PSP":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [new Input({})],
            });
            break;
          case "Outsource":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [new Input({})],
            });
            break;
          case "Remark":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [new Input({})],
            });
            break;
        }

        return result;
      },
    });
  }
);
