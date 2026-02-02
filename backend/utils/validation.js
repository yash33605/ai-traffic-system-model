const Joi = require('joi');

const violationSchema = Joi.object({
  timestamp: Joi.date().optional(),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    address: Joi.string().required()
  }).required(),
  violationType: Joi.string().valid('speeding', 'red_light', 'illegal_parking', 'wrong_way', 'other').required(),
  severity: Joi.string().valid('low', 'medium', 'high').required(),
  vehicleInfo: Joi.object({
    licensePlate: Joi.string().required(),
    vehicleType: Joi.string().valid('car', 'truck', 'motorcycle', 'bus').required(),
    color: Joi.string().required(),
    make: Joi.string().optional(),
    model: Joi.string().optional()
  }).required(),
  evidence: Joi.object({
    imageUrl: Joi.string().uri().optional(),
    videoUrl: Joi.string().uri().optional(),
    description: Joi.string().required()
  }).required(),
  fine: Joi.number().min(0).required(),
  status: Joi.string().valid('pending', 'paid', 'disputed', 'resolved').optional()
});

const validateViolation = (data, isUpdate = false) => {
  if (isUpdate) {
    return violationSchema.validate(data, { allowUnknown: true, stripUnknown: true });
  }
  return violationSchema.validate(data);
};

const riskAnalysisSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  radius: Joi.number().min(0.001).max(1).optional()
});

const validateRiskAnalysis = (data) => {
  return riskAnalysisSchema.validate(data);
};

const insightGenerationSchema = Joi.object({
  query: Joi.string().min(10).max(500).required(),
  type: Joi.string().valid('pattern', 'prediction', 'recommendation').optional()
});

const validateInsightGeneration = (data) => {
  return insightGenerationSchema.validate(data);
};

module.exports = {
  validateViolation,
  validateRiskAnalysis,
  validateInsightGeneration
};
