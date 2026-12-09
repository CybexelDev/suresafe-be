const Enquiry = require("../models/Enquiry");
const Product = require("../models/Product");
const crypto = require("crypto");

// Generate Enquiry Reference
const generateEnquiryId = async () => {
  let enquiryId;
  let exists = true;

  while (exists) {
    const number = crypto.randomInt(10000, 100000);

    enquiryId = `SS-ENQ-${number}`;

    exists = await Enquiry.exists({ enquiryId });
  }

  return enquiryId;
};

// Submit Enquiry (Public - No Login)
const createEnquiry = async (req, res) => {
  try {
    const {
      customerName,
      companyName,
      mobileNumber,
      email,
      deliveryLocation,
      requirements,
      responseChannel,
      items,
    } = req.body;

    if (
      !customerName ||
      !companyName ||
      !mobileNumber ||
      !email ||
      !deliveryLocation ||
      !responseChannel ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required enquiry details",
      });
    }

    const validChannels = ["Phone Call", "WhatsApp", "Email"];

    if (!validChannels.includes(responseChannel)) {
      return res.status(400).json({
        success: false,
        message: "Invalid response channel",
      });
    }

    const enquiryItems = [];

    for (const item of items) {
      if (
        !item.product ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity",
        });
      }

      const product = await Product.findOne({
        _id: item.product,
        isActive: true,
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "One or more products not found",
        });
      }

      enquiryItems.push({
        product: product._id,
        productName: product.label,
        quantity: item.quantity,
      });
    }

    // Calculate enquiry summary
    const itemsRequested = enquiryItems.length;

    const totalVolume = enquiryItems.reduce(
      (total, item) => total + item.quantity,
      0
    );

    // Generate reference number
    const enquiryId = await generateEnquiryId();

    // Create Enquiry
    const enquiry = await Enquiry.create({
      enquiryId,
      customerName,
      companyName,
      mobileNumber,
      email,
      deliveryLocation,
      requirements,
      responseChannel,
      items: enquiryItems,
      itemsRequested,
      totalVolume,
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",

      confirmation: {
        enquiryId: enquiry.enquiryId,
        submissionTime: enquiry.createdAt,
        itemsRequested: enquiry.itemsRequested,
        totalVolume: enquiry.totalVolume,
        status: enquiry.status,
      },

      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Get All Enquiries (Admin)
const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate("items.product", "label images sku")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Enquiry (Admin)
const getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id).populate(
      "items.product",
      "label images sku category priceWithGst"
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Enquiry Status (Admin)
const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "Pending",
      "Reviewed",
      "Quoted",
      "Completed",
      "Cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status",
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully",
      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Enquiry (Admin)
const deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  deleteEnquiry,
};