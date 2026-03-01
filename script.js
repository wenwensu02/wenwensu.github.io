// 全局变量
let photoData = [];
let currentImageIndex = 0;
let modalScale = 1;
let currentCategory = 'all';

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
  // 加载照片配置
  loadPhotoConfig();
  
  // 初始化事件监听
  initEventListeners();
  
  // 初始化回到顶部按钮
  initBackToTop();
});

// 加载照片配置
async function loadPhotoConfig() {
  try {
    // 加载photo-config.json
    const response = await fetch('photo-config.json');
    photoData = await response.json();
    
    // 填充照片画廊
    populateGallery();
    
    // 加载本地基础图片
    loadLocalImages();
  } catch (error) {
    console.error('加载照片配置失败:', error);
    // 使用默认照片数据
    useDefaultPhotoData();
  }
}

// 使用默认照片数据
function useDefaultPhotoData() {
  photoData = [
    { src: 'https://picsum.photos/id/1015/600/600', desc: '2025春节全家福', category: 'family' },
    { src: 'https://picsum.photos/id/1025/600/600', desc: '小宝3岁生日', category: 'celebration' },
    { src: 'https://picsum.photos/id/1080/600/600', desc: '周末亲子时光', category: 'parenting' },
    { src: 'https://picsum.photos/id/1060/600/600', desc: '全家旅行', category: 'travel' },
    { src: 'https://picsum.photos/id/1039/600/600', desc: '户外探险', category: 'parenting' },
    { src: 'https://picsum.photos/id/1074/600/600', desc: '家庭聚餐', category: 'family' },
    { src: 'https://picsum.photos/id/1082/600/600', desc: '节日庆祝', category: 'celebration' },
    { src: 'https://picsum.photos/id/1069/600/600', desc: '家庭运动日', category: 'parenting' }
  ];
  
  // 填充照片画廊
  populateGallery();
  
  // 加载默认基础图片
  loadDefaultImages();
  
  // 初始化分类导航
  initCategoryNavigation();
}

// 加载本地基础图片
function loadLocalImages() {
  // Banner背景
  loadLocalImage('banner-bg', './photos/banner.jpg', 'https://picsum.photos/id/1040/1920/1080', true);
  
  // 家庭合照
  loadLocalImage('family-photo', './photos/family.jpg', 'https://picsum.photos/id/1005/800/1000', false);
  
  // 微信二维码
  loadLocalImage('qrcode', './photos/qrcode.jpg', 'https://picsum.photos/id/237/300/300', false);
  
  // 初始化分类导航
  initCategoryNavigation();
}

// 加载默认基础图片
function loadDefaultImages() {
  // Banner背景
  document.getElementById('banner-bg').style.backgroundImage = 'url(https://picsum.photos/id/1040/1920/1080)';
  
  // 家庭合照
  document.getElementById('family-photo').src = 'https://picsum.photos/id/1005/800/1000';
  
  // 微信二维码
  document.getElementById('qrcode').src = 'https://picsum.photos/id/237/300/300';
}

// 检查并加载本地图片
function loadLocalImage(elementId, localPath, defaultPath, isBackground) {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  // 先设置默认图片，确保页面加载时能看到图片
  if (isBackground) {
    element.style.backgroundImage = `url('${defaultPath}')`;
  } else {
    element.src = defaultPath;
  }
  
  // 尝试加载本地图片
  const img = new Image();
  img.onload = function() {
    if (isBackground) {
      element.style.backgroundImage = `url('${localPath}')`;
      element.style.opacity = '0.4';
    } else {
      element.src = localPath;
    }
  };
  // 本地图片不存在时，保持默认图片
  img.onerror = function() {
    console.log('本地图片不存在，使用默认图片:', localPath);
  };
  img.src = localPath;
}

// 填充照片画廊
function populateGallery() {
  const galleryContainer = document.getElementById('photo-gallery');
  galleryContainer.innerHTML = '';
  
  if (photoData.length === 0) {
    // 无照片时显示提示
    galleryContainer.innerHTML = `
      <div class="col-span-full text-center py-16">
        <i class="fa fa-camera text-4xl text-gray-300 mb-4"></i>
        <p class="text-gray-500">暂无照片，请按照上传指南添加照片</p>
      </div>
    `;
    return;
  }
  
  photoData.forEach((photo, index) => {
    const photoElement = document.createElement('div');
    photoElement.className = 'gallery-item transform transition-all duration-300 hover:-translate-y-2 hover:shadow-md';
    
    // 创建图片元素
    const imgElement = document.createElement('img');
    imgElement.alt = photo.desc;
    imgElement.className = 'w-full h-64 object-cover rounded-lg transition-transform duration-300 hover:scale-105';
    imgElement.setAttribute('data-index', index);
    imgElement.setAttribute('loading', 'lazy');
    
    // 尝试加载本地图片
    const localPath = `./photos/photo${index + 1}.jpg`;
    const img = new Image();
    img.onload = function() {
      imgElement.src = localPath;
    };
    img.onerror = function() {
      imgElement.src = photo.src;
    };
    img.src = localPath;
    
    // 添加点击事件
    imgElement.addEventListener('click', function() {
      currentImageIndex = index;
      openImageModal();
    });
    
    photoElement.innerHTML = `
      <div class="overflow-hidden rounded-lg">
        <div class="relative aspect-square overflow-hidden bg-gray-100 cursor-pointer">
          <!-- 移除悬停提示，直接点击更换 -->
        </div>
        <div class="p-4 bg-white">
          <p class="text-gray-700 text-center">${photo.desc}</p>
        </div>
      </div>
    `;
    
    galleryContainer.appendChild(photoElement);
    // 将图片元素添加到容器中
    const imgContainer = photoElement.querySelector('.aspect-square');
    imgContainer.appendChild(imgElement);
    
    // 添加点击事件，实现点击更换照片
    imgContainer.addEventListener('click', function() {
      // 创建隐藏的文件输入框
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.multiple = false;
      fileInput.style.display = 'none';
      document.body.appendChild(fileInput);
      
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          // 替换照片
          replaceGalleryPhoto(file, originalIndex);
        }
        // 移除临时文件输入框
        document.body.removeChild(fileInput);
      };
      
      fileInput.click();
    });
  });
}

// 打开图片预览模态框
function openImageModal() {
  const modal = document.getElementById('image-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCaption = document.getElementById('modal-caption');
  const modalCounter = document.getElementById('modal-counter');
  
  const currentPhoto = photoData[currentImageIndex];
  
  // 重置缩放
  modalScale = 1;
  modalImage.style.transform = 'scale(1)';
  
  // 尝试加载本地图片
  const localPath = `./photos/photo${currentImageIndex + 1}.jpg`;
  const img = new Image();
  img.onload = function() {
    modalImage.src = localPath;
  };
  img.onerror = function() {
    modalImage.src = currentPhoto.src;
  };
  img.src = localPath;
  
  modalCaption.textContent = currentPhoto.desc;
  modalCounter.textContent = `${currentImageIndex + 1}/${photoData.length}`;
  
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

// 关闭图片预览模态框
function closeImageModal() {
  const modal = document.getElementById('image-modal');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// 显示上一张图片
function showPrevImage() {
  currentImageIndex = (currentImageIndex - 1 + photoData.length) % photoData.length;
  openImageModal();
}

// 显示下一张图片
function showNextImage() {
  currentImageIndex = (currentImageIndex + 1) % photoData.length;
  openImageModal();
}

// 初始化事件监听
function initEventListeners() {
  // 移动端菜单
  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  
  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', function() {
      mobileMenu.classList.toggle('hidden');
    });
    
    // 关闭移动端菜单（点击链接后）
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', function() {
        mobileMenu.classList.add('hidden');
      });
    });
  }
  
  // 图片预览
  const closeModalButton = document.getElementById('close-modal');
  const prevImageButton = document.getElementById('prev-image');
  const nextImageButton = document.getElementById('next-image');
  
  if (closeModalButton) closeModalButton.addEventListener('click', closeImageModal);
  if (prevImageButton) prevImageButton.addEventListener('click', showPrevImage);
  if (nextImageButton) nextImageButton.addEventListener('click', showNextImage);
  
  // 键盘事件
  document.addEventListener('keydown', function(e) {
    const modal = document.getElementById('image-modal');
    if (modal.classList.contains('hidden')) return;
    
    if (e.key === 'Escape') {
      closeImageModal();
    } else if (e.key === 'ArrowLeft') {
      showPrevImage();
    } else if (e.key === 'ArrowRight') {
      showNextImage();
    } else if (e.key === '+' || e.key === '=') {
      // 放大图片
      if (modalScale < 2) {
        modalScale += 0.2;
        document.getElementById('modal-image').style.transform = `scale(${modalScale})`;
      }
    } else if (e.key === '-' || e.key === '_') {
      // 缩小图片
      if (modalScale > 0.5) {
        modalScale -= 0.2;
        document.getElementById('modal-image').style.transform = `scale(${modalScale})`;
      }
    }
  });
  
  // 图片缩放（鼠标滚轮）
  const modalImage = document.getElementById('modal-image');
  if (modalImage) {
    modalImage.addEventListener('wheel', function(e) {
      e.preventDefault();
      if (e.deltaY < 0) {
        // 放大
        if (modalScale < 2) {
          modalScale += 0.1;
          modalImage.style.transform = `scale(${modalScale})`;
        }
      } else {
        // 缩小
        if (modalScale > 0.5) {
          modalScale -= 0.1;
          modalImage.style.transform = `scale(${modalScale})`;
        }
      }
    });
  }
  
  // 点击模态框背景关闭
  const imageModal = document.getElementById('image-modal');
  if (imageModal) {
    imageModal.addEventListener('click', function(e) {
      if (e.target === imageModal) {
        closeImageModal();
      }
    });
  }
  
  // 导航栏滚动效果
  window.addEventListener('scroll', function() {
    const navbar = document.getElementById('navbar');
    if (navbar) {
      if (window.scrollY > 50) {
        navbar.classList.add('shadow-md');
      } else {
        navbar.classList.remove('shadow-md');
      }
    }
  });
  
  // 初始化照片上传功能
  initPhotoUpload();
}

// 初始化照片上传功能
function initPhotoUpload() {
  // 创建隐藏的文件输入框
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.multiple = true;
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);
  
  // 上传 Banner 背景
  const uploadBanner = document.getElementById('upload-banner');
  if (uploadBanner) {
    uploadBanner.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'banner');
        }
      };
      fileInput.click();
    });
  }
  
  // 直接点击 Banner 背景更换
  const bannerBg = document.getElementById('banner-bg');
  if (bannerBg) {
    bannerBg.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'banner');
        }
      };
      fileInput.click();
    });
  }
  
  // 上传家庭合照
  const uploadFamily = document.getElementById('upload-family');
  if (uploadFamily) {
    uploadFamily.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'family');
        }
      };
      fileInput.click();
    });
  }
  
  // 直接点击家庭合照更换
  const familyPhoto = document.getElementById('family-photo');
  if (familyPhoto) {
    familyPhoto.parentElement.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'family');
        }
      };
      fileInput.click();
    });
  }
  
  // 上传微信二维码
  const uploadQrcode = document.getElementById('upload-qrcode');
  if (uploadQrcode) {
    uploadQrcode.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'qrcode');
        }
      };
      fileInput.click();
    });
  }
  
  // 直接点击微信二维码更换
  const qrcode = document.getElementById('qrcode');
  if (qrcode) {
    qrcode.parentElement.addEventListener('click', function() {
      fileInput.multiple = false;
      fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
          uploadPhoto(file, 'qrcode');
        }
      };
      fileInput.click();
    });
  }
  
  // 上传生活瞬间照片
  const uploadPhotos = document.getElementById('upload-photos');
  if (uploadPhotos) {
    uploadPhotos.addEventListener('click', function() {
      fileInput.multiple = true;
      fileInput.onchange = function(e) {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          uploadPhotosBatch(files);
        }
      };
      fileInput.click();
    });
  }
  
  // 点击现有照片进行替换
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('gallery-item') || (e.target.parentElement && e.target.parentElement.classList.contains('gallery-item'))) {
      const imgElement = e.target.tagName === 'IMG' ? e.target : e.target.querySelector('img');
      if (imgElement) {
        const index = parseInt(imgElement.getAttribute('data-index'));
        fileInput.multiple = false;
        fileInput.onchange = function(e) {
          const file = e.target.files[0];
          if (file) {
            replaceGalleryPhoto(file, index);
          }
        };
        fileInput.click();
      }
    }
  });
}

// 上传照片
function uploadPhoto(file, type) {
  // 检查文件大小
  if (file.size > 2 * 1024 * 1024) {
    alert('照片过大，请压缩后上传（单张不超过2MB）');
    return;
  }
  
  // 检查文件类型
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    alert('不支持的文件格式，请上传JPG/PNG/WebP格式的照片');
    return;
  }
  
  // 创建FileReader读取文件
  const reader = new FileReader();
  reader.onload = function(e) {
    const imageUrl = e.target.result;
    
    // 根据类型更新不同的元素
    switch (type) {
      case 'banner':
        const bannerBg = document.getElementById('banner-bg');
        if (bannerBg) {
          bannerBg.style.backgroundImage = `url('${imageUrl}')`;
          bannerBg.style.opacity = '0.4';
        }
        break;
      case 'family':
        const familyPhoto = document.getElementById('family-photo');
        if (familyPhoto) {
          familyPhoto.src = imageUrl;
        }
        break;
      case 'qrcode':
        const qrcode = document.getElementById('qrcode');
        if (qrcode) {
          qrcode.src = imageUrl;
        }
        break;
    }
    
    // 显示上传成功提示
    alert('照片上传成功！');
  };
  reader.readAsDataURL(file);
}

// 批量上传生活瞬间照片
function uploadPhotosBatch(files) {
  // 限制上传数量
  if (files.length > 9) {
    alert('一次最多上传9张照片');
    return;
  }
  
  // 检查文件大小和类型
  for (const file of files) {
    if (file.size > 2 * 1024 * 1024) {
      alert('照片过大，请压缩后上传（单张不超过2MB）');
      return;
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('不支持的文件格式，请上传JPG/PNG/WebP格式的照片');
      return;
    }
  }
  
  // 处理上传
  let uploadedCount = 0;
  const totalCount = files.length;
  
  files.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      const imageUrl = e.target.result;
      
      // 添加到照片数据
      const newIndex = photoData.length;
      photoData.push({
        src: imageUrl,
        desc: `生活瞬间 ${new Date().toLocaleDateString()}`
      });
      
      uploadedCount++;
      
      // 全部上传完成后更新画廊
      if (uploadedCount === totalCount) {
        populateGallery();
        alert(`成功上传 ${totalCount} 张照片！`);
      }
    };
    reader.readAsDataURL(file);
  });
}

// 替换画廊照片
function replaceGalleryPhoto(file, index) {
  // 检查文件大小
  if (file.size > 2 * 1024 * 1024) {
    alert('照片过大，请压缩后上传（单张不超过2MB）');
    return;
  }
  
  // 检查文件类型
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    alert('不支持的文件格式，请上传JPG/PNG/WebP格式的照片');
    return;
  }
  
  // 创建FileReader读取文件
  const reader = new FileReader();
  reader.onload = function(e) {
    const imageUrl = e.target.result;
    
    // 更新照片数据
    if (photoData[index]) {
      photoData[index].src = imageUrl;
      
      // 更新画廊显示
      populateGallery();
      
      // 显示上传成功提示
      alert('照片替换成功！');
    }
  };
  reader.readAsDataURL(file);
}

// 初始化回到顶部按钮
function initBackToTop() {
  const backToTopButton = document.getElementById('back-to-top');
  if (!backToTopButton) return;
  
  // 滚动事件
  window.addEventListener('scroll', function() {
    if (window.scrollY > 300) {
      backToTopButton.classList.remove('opacity-0', 'invisible');
      backToTopButton.classList.add('opacity-100', 'visible');
    } else {
      backToTopButton.classList.remove('opacity-100', 'visible');
      backToTopButton.classList.add('opacity-0', 'invisible');
    }
  });
  
  // 点击事件
  backToTopButton.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// 平滑滚动到指定元素
function smoothScrollTo(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
}

// 配置对象
const config = {
  "contactInfo": [
    { "icon": "fa-phone", "text": "138-0013-8000" },
    { "icon": "fa-envelope", "text": "family@example.com" },
    { "icon": "fa-map-marker", "text": "北京市朝阳区幸福小区123号" }
  ],
  "socialLinks": [
    { "icon": "fa-weixin", "url": "#" },
    { "icon": "fa-weibo", "url": "#" },
    { "icon": "fa-instagram", "url": "#" }
  ]
};

// 加载联系方式
function loadContactInfo() {
  const contactInfoContainer = document.getElementById('contact-info');
  const socialLinksContainer = document.getElementById('social-links');
  
  if (contactInfoContainer) {
    contactInfoContainer.innerHTML = '';
    config.contactInfo.forEach(item => {
      const contactItem = document.createElement('div');
      contactItem.className = 'flex items-center gap-3';
      contactItem.innerHTML = `
        <i class="fa ${item.icon} text-[#D8C4B6] text-xl"></i>
        <p class="text-gray-700">${item.text}</p>
      `;
      contactInfoContainer.appendChild(contactItem);
    });
  }
  
  if (socialLinksContainer) {
    socialLinksContainer.innerHTML = '';
    config.socialLinks.forEach(item => {
      const socialLink = document.createElement('a');
      socialLink.href = item.url;
      socialLink.className = 'text-[#D8C4B6] hover:text-[#C8B09E] transition-colors';
      socialLink.innerHTML = `<i class="fa ${item.icon} text-2xl"></i>`;
      socialLinksContainer.appendChild(socialLink);
    });
  }
}

// 在页面加载完成后加载联系方式
document.addEventListener('DOMContentLoaded', function() {
  loadContactInfo();
});
